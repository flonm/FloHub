import { el } from "./ui/dom";
import { fetchViewerLogin, GitHubError, readToken, writeToken } from "./api/github";
import type { Inbox } from "./core/inbox";
import { IGNORED_REPOS_KEY, parseRepo, readReviewScopes, REVIEW_SCOPES_KEY, type ReviewScope, writeReviewScope } from "./core/review-scope";
import { isMac, shortcutHelp } from "./core/shortcuts";
import { renderShortcutList } from "./ui/shortcut-list";
import { assignEntry, knownEntries, loadProfiles, PROFILES_KEY, type Profiles, saveProfiles } from "./core/profiles";
import { type ProfileActions, renderProfileEditor } from "./ui/profile-view";
import { FUN_KEY, funFrom, readFun, writeFun } from "./core/fun";
import { lookOf } from "./core/cow";
import { buy } from "./core/milk";
import { changeWardrobe, type Outfit, readWardrobe, toggle, type Wardrobe, WARDROBE_KEY, wardrobeFrom } from "./core/wardrobe";
import { renderShop, type ShopActions } from "./ui/shop-view";
import { type CowDex, DEX_KEY, dexFrom, rankOf, readDex } from "./core/cow-dex";
import { renderCowDex } from "./ui/cow-dex-view";
import { MergeCow, playsOnStage } from "./ui/merge-cow";

const form = document.querySelector<HTMLFormElement>("#token-form");
const input = document.querySelector<HTMLInputElement>("#token");
const status = document.querySelector<HTMLParagraphElement>("#status");
const clear = document.querySelector<HTMLButtonElement>("#clear");
const access = document.querySelector<HTMLDivElement>("#access");
const grant = document.querySelector<HTMLButtonElement>("#grant");
const repoList = document.querySelector<HTMLUListElement>("#repos");
const repoForm = document.querySelector<HTMLFormElement>("#add-repo");
const repoInput = document.querySelector<HTMLInputElement>("#repo");
const scopeStatus = document.querySelector<HTMLParagraphElement>("#scope-status");
const profileBox = document.querySelector<HTMLDivElement>("#profiles");
const entryForm = document.querySelector<HTMLFormElement>("#add-entry");
const entryInput = document.querySelector<HTMLInputElement>("#entry");
const entryStatus = document.querySelector<HTMLParagraphElement>("#entry-status");
const funBox = document.querySelector<HTMLInputElement>("#fun");
const dexBox = document.querySelector<HTMLDivElement>("#cow-dex");
const shopBox = document.querySelector<HTMLDivElement>("#cow-shop");
/** How long a try-on lasts: her walk, after which she wears what is hers again. */
const TRY_ON_MS = 6500;
const origins = requiredOrigins();

const shortcuts = shortcutHelp(isMac(navigator.platform));
document.querySelector("#keys")?.replaceWith(Object.assign(renderShortcutList(shortcuts), { id: "keys" }));
/** Repositories added on this page, kept in the list after they go back to the default. */
const added = new Map<string, string>();

if (access && grant) {
  void showAccess(access);
  grant.addEventListener("click", () => void requestAccess(access));
}

if (form && input && status && clear) {
  void showToken(input);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    void saveToken(input.value.trim());
  });
  clear.addEventListener("click", () => void removeToken(input));
}

if (repoList && repoForm && repoInput && scopeStatus) {
  void renderRepos(repoList);
  chrome.storage.onChanged.addListener((changes, area) => {
    const scoped = Object.hasOwn(changes, REVIEW_SCOPES_KEY) || Object.hasOwn(changes, IGNORED_REPOS_KEY);
    if ((area === "sync" && scoped) || (area === "local" && "inbox" in changes)) void renderRepos(repoList);
  });
  repoForm.addEventListener("submit", (event) => {
    event.preventDefault();
    void addDirectRepo(repoInput, scopeStatus);
  });
}

if (profileBox && entryForm && entryInput && entryStatus) {
  void renderProfiles(profileBox);
  chrome.storage.onChanged.addListener((changes, area) => {
    if ((area === "sync" && Object.hasOwn(changes, PROFILES_KEY)) || (area === "local" && "inbox" in changes)) void renderProfiles(profileBox);
  });
  entryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    void addEntry(entryInput, entryStatus);
  });
}

if (funBox) {
  void readFun().then(showFun);
  funBox.addEventListener("change", () => {
    showFun(funBox.checked);
    void writeFun(funBox.checked);
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "sync" && Object.hasOwn(changes, FUN_KEY)) showFun(funFrom(changes[FUN_KEY]?.newValue));
  });
}

if (dexBox) {
  const cow = new MergeCow();
  let dex: CowDex = { seen: {}, merges: 0 };
  let wardrobe: Wardrobe = { owned: [], wearing: {}, spent: 0 };
  let trying: ReturnType<typeof setTimeout> | undefined;
  /** @param outfit What she walks by in. Plays her walk, dressed for the date. */
  const walk = (outfit: Outfit): void => {
    clearTimeout(trying);
    cow.setOutfit(outfit);
    cow.setLook(lookOf(new Date()));
    cow.replay("walk");
    // Once she has walked by, she wears what is hers again.
    trying = setTimeout(() => {
      trying = undefined;
      cow.setOutfit(wardrobe.wearing);
    }, TRY_ON_MS);
  };
  const shopActions: ShopActions = {
    buy: (item) => void changeWardrobe((stored) => buy(item, dex, stored)).then((bought) => walk(bought.wearing)),
    wear: (item) => void changeWardrobe((stored) => (stored.owned.includes(item) ? { ...stored, wearing: toggle(stored.wearing, item) } : stored)),
    tryOn: walk,
  };
  const draw = (): void => {
    cow.setRank(rankOf(dex.merges));
    if (trying === undefined) cow.setOutfit(wardrobe.wearing);
    dexBox.replaceChildren(
      renderCowDex(
        dex,
        (name) => {
          // A replay dresses for the date like any show, the page may have been open since yesterday.
          cow.setLook(lookOf(new Date()));
          cow.replay(name);
        },
        playsOnStage,
      ),
    );
    shopBox?.replaceChildren(renderShop(dex, wardrobe, shopActions));
  };
  void (async () => {
    [dex, wardrobe] = await Promise.all([readDex(), readWardrobe()]);
    draw();
  })();
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "sync") return;
    if (Object.hasOwn(changes, DEX_KEY)) dex = dexFrom(changes[DEX_KEY]?.newValue);
    if (Object.hasOwn(changes, WARDROBE_KEY)) wardrobe = wardrobeFrom(changes[WARDROBE_KEY]?.newValue);
    if (Object.hasOwn(changes, DEX_KEY) || Object.hasOwn(changes, WARDROBE_KEY)) draw();
  });
}

/** @param on Whether fun mode is on, which the checkbox shows. */
function showFun(on: boolean): void {
  if (funBox) funBox.checked = on;
}

/** Every change reads the profiles afresh, so one made in the popup meanwhile isn't undone. */
const profileActions: ProfileActions = {
  pick: (active) => void changeProfiles((profiles) => ({ ...profiles, active })),
  rename: (index, name) =>
    void changeProfiles((profiles) => {
      const names: Profiles["names"] = [...profiles.names];
      names[index] = name.trim() || names[index];
      return { ...profiles, names };
    }),
  assign: (entry, profile) => void changeProfiles((profiles) => assignEntry(profiles, entry, profile)),
};

async function changeProfiles(change: (profiles: Profiles) => Profiles): Promise<void> {
  await saveProfiles(change(await loadProfiles()));
}

/**
 * Lists every owner the inbox or the profiles know, and every repository listed on its own, each with its profile.
 * @param box The element to fill.
 */
async function renderProfiles(box: HTMLElement): Promise<void> {
  const [profiles, stored] = await Promise.all([loadProfiles(), chrome.storage.local.get("inbox")]);
  const focused = box.contains(document.activeElement) ? (document.activeElement as HTMLElement) : null;
  const key = focused?.dataset.entry ?? focused?.dataset.profile ?? focused?.dataset.focusKey;
  box.replaceChildren(renderProfileEditor(profiles, knownEntries(stored.inbox as Inbox | undefined, profiles), profileActions));
  if (key) box.querySelector<HTMLElement>(`[data-entry="${CSS.escape(key)}"], [data-profile="${CSS.escape(key)}"], [data-focus-key="${CSS.escape(key)}"]`)?.focus();
}

const OWNER_PATTERN = /^[\w-]+$/u;

/** Adds an owner, or a repository that should go elsewhere than its owner, to the first profile. */
async function addEntry(field: HTMLInputElement, notice: HTMLElement): Promise<void> {
  const typed = field.value.trim().replace(/^(https?:\/\/)?github\.com\//iu, "").replace(/\/$/u, "");
  const owner = OWNER_PATTERN.test(typed) ? typed : null;
  const entry = typed.includes("/") ? parseRepo(typed) : owner;
  if (!entry) {
    notice.textContent = "Enter an owner, like octo-org, or a repository, like octo-org/api.";
    notice.dataset.tone = "error";
    return;
  }
  const profiles = await loadProfiles();
  await saveProfiles(assignEntry(profiles, entry, 0));
  field.value = "";
  notice.textContent = `Added ${entry} to ${profiles.names[0]}. Change its profile in the list.`;
  notice.dataset.tone = "info";
}

async function requestAccess(notice: HTMLElement): Promise<void> {
  await chrome.permissions.request({ origins });
  await showAccess(notice);
}

async function showToken(field: HTMLInputElement): Promise<void> {
  const token = await readToken();
  if (!token) return;
  field.value = token;
  await check(token);
}

async function saveToken(token: string): Promise<void> {
  if (!token) {
    show("Paste a token first.", "error");
    return;
  }
  if (await check(token)) await writeToken(token);
}

async function removeToken(field: HTMLInputElement): Promise<void> {
  await writeToken("");
  field.value = "";
  show("Token removed.", "info");
}

async function addDirectRepo(field: HTMLInputElement, notice: HTMLElement): Promise<void> {
  const repo = parseRepo(field.value);
  if (!repo) {
    notice.textContent = "Enter a repository as owner/repo.";
    notice.dataset.tone = "error";
    return;
  }
  added.set(repo.toLowerCase(), repo);
  await writeReviewScope(repo, "direct");
  field.value = "";
  notice.textContent = `Showing only direct requests in ${repo}.`;
  notice.dataset.tone = "info";
}

/**
 * Lists the repositories in the inbox and the ones set to count only direct requests or none, each with its setting.
 * @param list The list to fill.
 */
async function renderRepos(list: HTMLUListElement): Promise<void> {
  const [scopes, stored] = await Promise.all([readReviewScopes(), chrome.storage.local.get("inbox")]);
  const inbox = stored.inbox as Inbox | undefined;
  const names = new Map(added);
  for (const repo of scopes.keys()) if (!names.has(repo)) names.set(repo, repo);
  for (const entry of [...(inbox?.review ?? []), ...(inbox?.mine ?? [])]) names.set(entry.repo.toLowerCase(), entry.repo);
  const rows = [...names.values()].toSorted((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
  const focused = list.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset.repo : undefined;
  list.replaceChildren(...rows.map((repo) => renderRepo(repo, scopes.get(repo.toLowerCase()) ?? "teams")));
  if (focused) list.querySelector<HTMLSelectElement>(`select[data-repo="${CSS.escape(focused)}"]`)?.focus();
}

function renderRepo(repo: string, scope: ReviewScope): HTMLLIElement {
  const item = el("li");
  const select = el("select", { "aria-label": `Review requests in ${repo}`, "data-repo": repo.toLowerCase() });
  select.append(
    el("option", { value: "teams" }, "Me and my teams"),
    el("option", { value: "direct" }, "Only me"),
    el("option", { value: "none" }, "None"),
  );
  select.value = scope;
  select.addEventListener("change", () => void writeReviewScope(repo, select.value as ReviewScope));
  item.append(el("span", { class: "name", title: repo }, repo), select);
  return item;
}

async function check(token: string): Promise<boolean> {
  show("Checking the token…", "info");
  try {
    const login = await fetchViewerLogin(token);
    show(`Saved. Signed in as ${login}. Reload open pull request tabs to pick it up.`, "success");
    return true;
  } catch (error) {
    show(error instanceof GitHubError ? error.message : "Could not reach GitHub.", "error");
    return false;
  }
}

function show(message: string, tone: "info" | "success" | "error"): void {
  if (!status) return;
  status.textContent = message;
  status.dataset.tone = tone;
}

/** @returns Every origin the content script and the GitHub API calls need. */
function requiredOrigins(): string[] {
  const manifest = chrome.runtime.getManifest();
  const matches = manifest.content_scripts?.flatMap((script) => script.matches ?? []) ?? [];
  return [...new Set([...matches, ...((manifest.host_permissions as string[] | undefined) ?? [])])];
}

async function showAccess(notice: HTMLElement): Promise<void> {
  notice.hidden = await chrome.permissions.contains({ origins });
}
