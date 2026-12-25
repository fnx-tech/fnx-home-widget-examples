// A small page for running a built widget the way the homepage's frame does: scripts only. The calls the frame's sandbox
// (`allow-scripts` and nothing else) blocks throw here, and a form's submit event never fires.
import vm from 'node:vm';

const blocked = (name) => () => {
  throw new Error(`${name} is not allowed in the homepage's frame`);
};

class Node {
  constructor(tag) {
    this.tag = tag;
    this.children = [];
    this.listeners = {};
    this.attributes = {};
    this.dataset = {};
    this.style = { setProperty() {} };
    this.classList = { toggle() {} };
    this.own = '';
    this.value = '';
  }

  get textContent() {
    return this.own + this.children.map((child) => child.textContent).join('');
  }

  set textContent(value) {
    this.own = String(value);
    this.children = [];
  }

  append(...nodes) {
    this.children.push(...nodes);
  }

  appendChild(node) {
    this.children.push(node);
    return node;
  }

  replaceChildren(...nodes) {
    this.children = nodes;
    this.own = '';
  }

  setAttribute(name, value) {
    this.attributes[name] = String(value);
  }

  addEventListener(type, listener) {
    (this.listeners[type] ??= []).push(listener);
  }

  fire(type, event = {}) {
    for (const listener of this.listeners[type] ?? []) listener({ type, target: this, preventDefault() {}, ...event });
  }

  // A click runs the click listeners. A submit button never makes the form fire `submit`: the frame refuses it.
  click() {
    this.fire('click');
  }

  find(test, found = []) {
    if (test(this)) found.push(this);
    for (const child of this.children) child.find(test, found);
    return found;
  }
}

/** Loads built widget code into a fresh page. `answer` is what the widget's fetch gets back. */
export function openWidget(code, answer = []) {
  const sent = [];
  const parent = { postMessage: (message) => sent.push(message) };
  const root = new Node('div');
  const body = new Node('body');
  const document = {
    getElementById: () => root,
    createElement: (tag) => new Node(tag),
    body,
    head: new Node('head'),
    get cookie() {
      return blocked('document.cookie')();
    },
  };
  const listeners = [];
  const context = {
    window: { parent, addEventListener: (type, listener) => type === 'message' && listeners.push(listener) },
    document,
    fetch: async () => ({ ok: true, json: async () => answer }),
    alert: blocked('alert'),
    confirm: blocked('confirm'),
    prompt: blocked('prompt'),
    open: blocked('window.open'),
    TextEncoder,
    Intl,
    URL,
    JSON,
    Date,
    String,
    Number,
    Object,
    Array,
    Error,
    Promise,
    Boolean,
  };
  for (const name of ['localStorage', 'sessionStorage', 'indexedDB']) {
    Object.defineProperty(context, name, { get: blocked(name) });
  }
  vm.runInNewContext(code, context);
  const send = (data) => {
    for (const listener of listeners) listener({ source: parent, data });
  };
  const settle = () => new Promise((resolve) => setImmediate(resolve));
  return { root, sent, send, settle, text: () => root.textContent };
}

export const buttons = (root) => root.find((node) => node.tag === 'button');
export const inputs = (root) => root.find((node) => node.tag === 'input');
