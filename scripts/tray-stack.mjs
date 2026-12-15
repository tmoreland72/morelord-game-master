// The tray sits above Foundry's window layer and below tooltips.
// ApplicationV2.bringToFront raises a window by incrementing the shared _maxZ
// counter from that window layer. Dialogs use the same counter, so a tray at
// the tooltip layer covers them.
//
// dnd5e 6.0.6 has no BasicRollConfigurationDialog class. The dialog is
// RollConfigurationDialog (hook renderRollConfigurationDialog), extending
// Dialog5e. Its element is a non-modal <dialog class="application roll-configuration">
// shown with show(), not showModal(), so it is not in the browser top layer and
// z-index does apply. BasicRoll.buildConfigure sets dialog.sheet from the
// .application under the click, and RollConfigurationDialog.configure then calls
// sheet._renderChild. Foundry renders that child inside the sheet or sidebar.
// A z-index written on the dialog cannot escape that window, which itself sits
// under the tray. renderApplicationV2 runs before renderChild finishes moving
// the element, and Foundry then assigns element.style.zIndex from the window
// band. That assignment clears an !important inline value. The dialog is lifted
// to document.body after render and renderChild settle, and again on the next
// frame, and a stylesheet rule keeps a body-level roll dialog above the tray
// when that later assignment wins.

import {registerMethodWrapper} from "../../morelord-core/scripts/ui/method-wrapper.js";
const hooked = new WeakSet();
const POPUP_CLASS_NAMES = new Set([
  "SituationsApp",
  "OptionPickerApp",
  "ItemCatalogPickerApp",
  "ReadOnlyItemPreview",
  "Dialog5e",
  "RollConfigurationDialog",
  "D20RollConfigurationDialog",
  "AttackRollConfigurationDialog",
  "DamageRollConfigurationDialog",
  "SkillToolRollConfigurationDialog",
  "RollResolver"
]);
const RENDER_HOOKS = [
  "renderApplicationV2",
  "renderApplication",
  "renderDialogV2",
  "renderDialog5e",
  "renderRollConfigurationDialog",
  "renderD20RollConfigurationDialog",
  "renderAttackRollConfigurationDialog",
  "renderDamageRollConfigurationDialog",
  "renderSkillToolRollConfigurationDialog",
  "renderRollResolver"
];
export const TRAY_Z_OFFSET = 1000;

function named(app, name) {
  let ctor = app?.constructor;
  while (ctor) {
    if (ctor.name === name) return true;
    ctor = Object.getPrototypeOf(ctor);
  }
  return false;
}

function classNames(element) {
  if (!element) return [];
  if (element.classList && typeof element.classList[Symbol.iterator] === "function") return [...element.classList];
  if (typeof element.className === "string") return element.className.split(/\s+/).filter(Boolean);
  return [];
}

export function isPopupElement(element) {
  if (!element || element.nodeType === 3) return false;
  if (element.matches?.(":modal")) return false;
  if (typeof HTMLDialogElement === "function" && element instanceof HTMLDialogElement) return true;
  if (element.tagName === "DIALOG") return true;
  return classNames(element).includes("roll-configuration");
}

export function isTrayPopup(app, {DialogV2, Dialog, ChatPopout, FilePicker} = {}) {
  if (!app) return false;
  if (DialogV2 && app instanceof DialogV2) return true;
  if (Dialog && app instanceof Dialog) return true;
  if (ChatPopout && app instanceof ChatPopout) return true;
  if (FilePicker && (app instanceof FilePicker || (FilePicker.implementation && app instanceof FilePicker.implementation))) return true;
  if (named(app, "ChatPopout") || named(app, "FilePicker")) return true;
  if ([...POPUP_CLASS_NAMES].some(name => named(app, name))) return true;
  const classes = app.options?.classes;
  if (Array.isArray(classes) && classes.includes("roll-configuration")) return true;
  if (app.options?.tag === "dialog") return true;
  return isPopupElement(appElement(app));
}

function numeric(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function isDomElement(value) {
  if (!value || (typeof value !== "object" && typeof value !== "function")) return false;
  if (value.nodeType === 1) return true;
  try {
    const ctor = globalThis.Element;
    return typeof ctor === "function" && value instanceof ctor;
  } catch {
    return false;
  }
}

function nestedNode(value) {
  if (!value || (typeof value !== "object" && typeof value !== "function")) return null;
  if (typeof value.get === "function") {
    try {
      const got = value.get(0);
      if (got != null && got !== value) return got;
    } catch { /* A jQuery-like collection can refuse get(). */ }
  }
  try {
    if (typeof value.length === "number" && value.length > 0) {
      const first = value[0];
      if (first != null && first !== value) return first;
    }
  } catch { /* An exotic collection can refuse index access. */ }
  return null;
}

// Application elements are an HTMLElement, a jQuery collection, or a list of
// nodes. A window that has not rendered yet has none of those.
export function resolveStackElement(value, seen = new Set()) {
  if (isDomElement(value)) return value;
  if (!value || (typeof value !== "object" && typeof value !== "function")) return null;
  if (seen.has(value)) return null;
  seen.add(value);
  return resolveStackElement(nestedNode(value), seen);
}

function appElement(app) {
  try { return resolveStackElement(app?.element); }
  catch { return null; }
}

export function createStackController({root, windowLayer = 100, tooltipLayer = 9999, readZ, writeZ, readMaxZ, writeMaxZ, kinds = {}}) {
  let highestWindow = Math.max(0, windowLayer);
  let popupFront = 0;

  function trayZ() {
    const z = numeric(readZ(root));
    return z > 0 ? z : windowLayer + TRAY_Z_OFFSET;
  }

  function capMax() {
    const tray = trayZ();
    const current = (readMaxZ?.() ?? []).filter(z => Number.isFinite(z));
    const low = current.filter(z => z < tray);
    const ceiling = Math.min(tray - 1, Math.max(highestWindow, windowLayer, ...low, 0));
    writeMaxZ?.(ceiling, tray);
  }

  function place(app) {
    const element = appElement(app);
    if (!element || element === root) return;
    if (element.matches?.(":modal")) { capMax(); return; }
    const tray = trayZ();
    const limit = tooltipLayer - 1;
    if (isTrayPopup(app, kinds)) {
      if (limit <= tray) return;
      let next = numeric(readZ(element));
      if (!(next > tray && next <= limit && next >= popupFront)) {
        next = Math.min(limit, Math.max(tray + 1, popupFront + 1));
      }
      popupFront = Math.max(popupFront, next);
      writeZ(app, next);
      capMax();
      return;
    }
    const current = numeric(readZ(element));
    if (current < tray) {
      highestWindow = Math.max(highestWindow, current);
      return;
    }
    const next = Math.min(tray - 1, Math.max(highestWindow, windowLayer) + 1);
    const assigned = next >= tray ? tray - 1 : next;
    writeZ(app, assigned);
    highestWindow = Math.max(highestWindow, assigned);
    capMax();
  }

  return {place};
}

function cssNumber(view, element, name, fallback) {
  const raw = view.getComputedStyle(element).getPropertyValue?.(name);
  const text = String(raw ?? "").trim();
  if (!text) return fallback;
  const value = Number(text);
  return Number.isFinite(value) ? value : fallback;
}

function wrap(name, after, env, target) {
  function stacked(wrapped, ...args) {
    const result = wrapped(...args);
    // Stacking runs after the module's own render. A bad window is skipped
    // there; this guard keeps that window's return value if stacking still fails.
    try { after(this, args, result); }
    catch { /* A third-party window keeps the result of its own render. */ }
    return result;
  }
  // libWrapper attributes registration to the module making the immediate call.
  registerMethodWrapper("morelord-game-master", `${target}.${name}`, stacked, "WRAPPER", env, (...args) => env.libWrapper.register(...args));
}

function legacyDialog(foundry) {
  const dialog = foundry?.appv1?.api?.Dialog;
  if (typeof dialog !== "function" || dialog === foundry?.applications?.api?.DialogV2) return undefined;
  return dialog;
}

function hookTarget(app, html) {
  if (appElement(app)) return app;
  const element = resolveStackElement(html) ?? resolveStackElement(app);
  if (!element) return app;
  return {element, options: {tag: element.tagName === "DIALOG" ? "dialog" : undefined, classes: classNames(element)}, position: {}};
}

export function installTrayStack(root, env = globalThis) {
  const foundry = env.foundry;
  const ApplicationV2 = foundry?.applications?.api?.ApplicationV2;
  const doc = env.document;
  const view = doc?.defaultView ?? env;
  if (!root || !ApplicationV2?.prototype || typeof view?.getComputedStyle !== "function") return false;

  const readZ = element => {
    const node = resolveStackElement(element);
    if (!node) return 0;
    const styleView = node.ownerDocument?.defaultView;
    const reader = typeof styleView?.getComputedStyle === "function" ? styleView : view;
    try { return numeric(reader.getComputedStyle(node).zIndex); }
    catch { return 0; }
  };
  const writeZ = (app, z) => {
    const element = appElement(app);
    if (typeof element?.style?.setProperty === "function") {
      element.style.setProperty("z-index", String(z), "important");
      if (isTrayPopup(app, kinds)) {
        element.classList?.add("ml-game-master-tray-popup");
        element.style.setProperty("--ml-game-master-popup-z", String(z));
      }
    }
    else if (element?.style) element.style.zIndex = String(z);
    if (app?.position && typeof app.position === "object") app.position.zIndex = z;
  };
  const kinds = {
    DialogV2: ApplicationV2 && foundry.applications.api.DialogV2,
    Dialog: legacyDialog(foundry),
    ChatPopout: foundry.applications?.sidebar?.apps?.ChatPopout,
    FilePicker: foundry.applications?.apps?.FilePicker
  };
  const liftPopup = app => {
    try {
      if (!isTrayPopup(app, kinds)) return;
      const element = appElement(app);
      const body = element?.ownerDocument?.body;
      if (!element || !body || element === root || element.matches?.(":modal")) return;
      let position = "";
      try { position = element.ownerDocument.defaultView?.getComputedStyle(element)?.position ?? ""; }
      catch { position = ""; }
      if (!element.parentElement || element.parentElement === body) {
        if (position && position !== "fixed" && element.style) element.style.position = "fixed";
        return;
      }
      const rect = typeof element.getBoundingClientRect === "function" ? element.getBoundingClientRect() : null;
      body.append(element);
      if (!element.style) return;
      element.style.position = "fixed";
      if (rect && Number.isFinite(rect.left) && Number.isFinite(rect.top) && (rect.width || rect.height)) {
        element.style.left = `${rect.left}px`;
        element.style.top = `${rect.top}px`;
      }
    } catch { /* A third-party popup stays where its module rendered it. */ }
  };
  const controller = createStackController({
    root,
    windowLayer: cssNumber(view, doc.documentElement, "--z-index-window", 100),
    tooltipLayer: cssNumber(view, doc.documentElement, "--z-index-tooltip", 9999),
    readZ,
    writeZ,
    readMaxZ: () => [ApplicationV2._maxZ].filter(z => typeof z === "number"),
    writeMaxZ: (ceiling, tray) => {
      try {
        if (typeof ApplicationV2._maxZ === "number" && ApplicationV2._maxZ >= tray) ApplicationV2._maxZ = ceiling;
      } catch { /* Foundry owns this counter. */ }
    },
    kinds
  });
  let placing = false;
  const place = app => {
    if (placing || !app) return;
    const element=appElement(app);
    if(root.ownerDocument?.body?.classList?.contains?.('detached') || element?.ownerDocument?.body?.classList?.contains?.('detached'))return;
    placing = true;
    try { liftPopup(app); controller.place(app); }
    catch { /* One window cannot stop the tray from placing the others. */ }
    finally { placing = false; }
  };
  const settle = app => {
    const run = () => { try { place(app); } catch { /* The window is skipped. */ } };
    run();
    Promise.resolve().then(run).catch(() => {});
    let ownerView;
    try { ownerView = appElement(app)?.ownerDocument?.defaultView; }
    catch { ownerView = undefined; }
    try {
      if (typeof ownerView?.requestAnimationFrame === "function") ownerView.requestAnimationFrame(run);
      if (typeof ownerView?.setTimeout === "function") ownerView.setTimeout(run, 0);
    } catch { /* This window has no timer. */ }
  };
  const passedElement = value => {
    try { return value?.element; }
    catch { return null; }
  };
  const afterStack = (app, args, result) => {
    const passed = args.length ? args[0] : null;
    const target = passed && passedElement(passed) ? passed : app;
    const subject = target && passedElement(target) ? target : app;
    settle(subject);
    Promise.resolve(result).then(() => settle(subject), () => {});
  };
  const wrapV2 = (name, after) => wrap(name, after, env, "foundry.applications.api.ApplicationV2.prototype");
  wrapV2("bringToFront", app => settle(app));
  wrapV2("setPosition", app => settle(app));
  wrapV2("render", afterStack);
  wrapV2("renderChild", (_parent, args, result) => {
    const child = args?.[0];
    settle(child);
    Promise.resolve(result).then(() => settle(child), () => {});
  });
  const ApplicationV1 = foundry.appv1?.api?.Application;
  if (ApplicationV1?.prototype && ApplicationV1 !== ApplicationV2) {
    wrap("bringToTop", app => settle(app), env, "foundry.appv1.api.Application.prototype");
    wrap("setPosition", app => settle(app), env, "foundry.appv1.api.Application.prototype");
  }
  const hooks = env.Hooks;
  if (hooks && typeof hooks.on === "function" && !hooked.has(hooks)) {
    hooked.add(hooks);
    const onRender = (app, html) => settle(hookTarget(app, html));
    for (const name of RENDER_HOOKS) hooks.on(name, onRender);
  }
  const appFor = element => {
    try {
      for (const app of foundry.applications.instances?.values?.() ?? []) if (appElement(app) === element) return app;
    } catch { /* Foundry owns the instance list. */ }
    return hookTarget(element);
  };
  if (typeof doc.body?.querySelectorAll === "function") {
    for (const element of doc.body.querySelectorAll("dialog.roll-configuration")) settle(appFor(element));
  }
  if (typeof view.MutationObserver === "function" && doc.body) {
    const observer = new view.MutationObserver(records => {
      for (const record of records) {
        for (const node of record.addedNodes ?? []) {
          if (!node || node.nodeType !== 1) continue;
          const found = [];
          if (node.matches?.("dialog.roll-configuration")) found.push(node);
          if (typeof node.querySelectorAll === "function") found.push(...node.querySelectorAll("dialog.roll-configuration"));
          for (const element of found) settle(appFor(element));
        }
      }
    });
    observer.observe(doc.body, {childList: true, subtree: true});
  }
  try {
    for (const app of foundry.applications.instances?.values?.() ?? []) settle(app);
  } catch { /* A window already on screen is skipped. */ }
  try {
    for (const app of Object.values(env.ui?.windows ?? {})) settle(app);
  } catch { /* A legacy window is skipped. */ }
  return true;
}
