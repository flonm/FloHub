import {
  dismissReview,
  fetchOverview,
  fetchPendingComments,
  fetchReviewComment,
  fetchReviewDiscussion,
  fetchVersionPatch,
  fetchVersions,
  fetchViewedFiles,
  GitHubError,
  movePullRequest,
  pokeReviewer,
  postComment,
  readToken,
  rerequestReview,
  runReviewAction,
  setFileViewed,
  submitReview,
  type VersionPatch,
} from "./api/github";
import { clearInbox, ensureInboxAlarm, INBOX_ALARM, loadEverything, refreshBadge, refreshInbox, refreshInboxAgain } from "./api/inbox-sync";
import { MARKS_KEY } from "./core/inbox-marks";
import { PROFILES_KEY } from "./core/profiles";
import { isValidMessage, maySend, type Message, type Reply, type ReplyByType, type SenderInfo } from "./api/messages";
import { clearOverviewCache, queueCacheWrite, writeCachedOverview } from "./api/overview-cache";
import {
  clearVersionCache,
  patchKey,
  queueVersionCache,
  readCachedPatch,
  writeCachedHistory,
  writeCachedPatch,
} from "./api/version-cache";
import type { PullRef } from "./core/pull-ref";
import { IGNORED_REPOS_KEY, REVIEW_SCOPES_KEY } from "./core/review-scope";

chrome.runtime.onMessage.addListener((message: Message, sender, sendResponse) => {
  const from: SenderInfo = { id: sender.id ?? "", url: sender.url ?? sender.tab?.url };
  // The content script is the only context that may ask for a GitHub action; a message from anywhere else, or one
  // whose fields could forge an API path, is refused before the token is read.
  if (!maySend(message, from, chrome.runtime.id) || !isValidMessage(message)) {
    sendResponse({ ok: false, code: "failed", message: "FloHub refused a request it could not verify." });
    return true;
  }
  void handle(message).then(sendResponse);
  return true;
});

void ensureInboxAlarm();
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === INBOX_ALARM) void refreshInbox().catch(() => undefined);
});
chrome.runtime.onStartup.addListener(() => void refreshInbox().catch(() => undefined));
chrome.runtime.onInstalled.addListener(() => {
  void refreshInbox().catch(() => undefined);
  // The merge cow's trick picker is gone: she picks at random, and the cow collection keeps what the viewer found.
  void chrome.storage.sync.remove("cowTrick").catch(() => undefined);
});
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && (Object.hasOwn(changes, REVIEW_SCOPES_KEY) || Object.hasOwn(changes, IGNORED_REPOS_KEY))) void refreshInboxAgain().catch(() => undefined);
  if ((area === "local" && Object.hasOwn(changes, MARKS_KEY)) || (area === "sync" && Object.hasOwn(changes, PROFILES_KEY))) {
    void refreshBadge().catch(() => undefined);
  }
  if (area !== "local" || !("token" in changes)) return;
  void queueCacheWrite(clearOverviewCache);
  void queueVersionCache(clearVersionCache);
  void clearInbox().then(async () => refreshInbox()).catch(() => undefined);
});

async function handle(message: Message): Promise<Reply<ReplyByType[Message["type"]]>> {
  try {
    switch (message.type) {
      case "inbox": {
        return { ok: true, value: await refreshInbox(message.maxAgeMs) };
      }
      case "everything": {
        return { ok: true, value: await loadEverything(message.scopes) };
      }
      case "overview": {
        const token = await readToken();
        const overview = await fetchOverview(message.ref);
        void queueCacheWrite(async () => {
          if ((await readToken()) === token) await writeCachedOverview(message.ref, overview);
        });
        return { ok: true, value: overview };
      }
      case "poke": {
        await pokeReviewer(message.ref, message.reviewer);
        return { ok: true, value: null };
      }
      case "dismiss-review": {
        await dismissReview(message.reviewId, message.message);
        return { ok: true, value: null };
      }
      case "post-comment": {
        await postComment(message.ref, message.body);
        return { ok: true, value: null };
      }
      case "rerequest": {
        await rerequestReview(message.ref, message.login);
        return { ok: true, value: null };
      }
      case "viewed-files": {
        return { ok: true, value: await fetchViewedFiles(message.ref) };
      }
      case "set-viewed": {
        await setFileViewed(message.pullRequestId, message.path, message.viewed);
        return { ok: true, value: null };
      }
      case "pending-comments": {
        return { ok: true, value: await fetchPendingComments(message.ref) };
      }
      case "submit-review": {
        await submitReview(message.ref, message.event, message.body);
        return { ok: true, value: null };
      }
      case "move-pull": {
        await movePullRequest(message.pullRequestId, message.move);
        return { ok: true, value: null };
      }
      case "versions": {
        const token = await readToken();
        const history = await fetchVersions(message.ref);
        void queueVersionCache(async () => {
          if ((await readToken()) === token) await writeCachedHistory(message.ref, history);
        });
        return { ok: true, value: history };
      }
      case "version-patch": {
        return { ok: true, value: await versionPatch(message.ref, message.head, message.bases) };
      }
      case "review-comment": {
        return { ok: true, value: await fetchReviewComment(message.ref, message.link) };
      }
      case "review-threads": {
        return { ok: true, value: await fetchReviewDiscussion(message.ref) };
      }
      case "review-action": {
        await runReviewAction(message.ref, message.action);
        return { ok: true, value: null };
      }
      case "open-options": {
        await chrome.runtime.openOptionsPage();
        return { ok: true, value: null };
      }
    }
  } catch (error) {
    if (error instanceof GitHubError) return { ok: false, code: error.code, message: error.message };
    return { ok: false, code: "failed", message: "Could not reach GitHub." };
  }
}

/** Answers from the stored patches when it can: a version's patch never changes, but fetching it takes a while. */
async function versionPatch(ref: PullRef, head: string, bases: string[]): Promise<VersionPatch> {
  const key = patchKey(ref, head, bases);
  // A hit marks the patch as used, a write, so the read queues behind the writes before it.
  const cached = await queueVersionCache(async () => readCachedPatch(key));
  if (cached) return cached;
  const token = await readToken();
  const patch = await fetchVersionPatch(ref, head, bases);
  void queueVersionCache(async () => {
    if ((await readToken()) === token) await writeCachedPatch(key, patch);
  });
  return patch;
}
