import { createElement, useEffect, useState } from "react";

const LANGUAGE_KEY = "timing-language";
const supportedLanguages = new Set(["zh-Hans", "zh-Hant"]);
const converterPromises = new Map();
const sourceText = new WeakMap();
const sourceAttributes = new WeakMap();
const translatedAttributes = ["aria-label", "placeholder", "title"];

function loadConverter(language) {
  if (!converterPromises.has(language)) {
    const converterPromise = language === "zh-Hant"
      ? import("opencc-js/cn2t").then(({ Converter }) => Converter({ from: "cn", to: "tw" }))
      : import("opencc-js/t2cn").then(({ Converter }) => Converter({ from: "tw", to: "cn" }));
    converterPromises.set(language, converterPromise);
  }
  return converterPromises.get(language);
}

function convert(value, converter) {
  if (!value || !/[\u3400-\u9fff]/u.test(value)) return value;
  return converter(value);
}

function isProtected(node) {
  const element = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
  return Boolean(element?.closest("script, style, textarea, input, [data-language-fixed]"));
}

function translateTree(root, converter) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    if (!isProtected(node)) {
      if (!sourceText.has(node)) sourceText.set(node, node.nodeValue || "");
      const translated = convert(sourceText.get(node), converter);
      if (node.nodeValue !== translated) node.nodeValue = translated;
    }
    node = walker.nextNode();
  }

  root.querySelectorAll?.(translatedAttributes.map((name) => `[${name}]`).join(",")).forEach((element) => {
    if (isProtected(element)) return;
    let attributes = sourceAttributes.get(element);
    if (!attributes) {
      attributes = new Map();
      sourceAttributes.set(element, attributes);
    }
    translatedAttributes.forEach((name) => {
      if (!element.hasAttribute(name)) return;
      if (!attributes.has(name)) attributes.set(name, element.getAttribute(name) || "");
      const translated = convert(attributes.get(name), converter);
      if (element.getAttribute(name) !== translated) element.setAttribute(name, translated);
    });
  });
}

export function useLanguagePreference() {
  const [language, setLanguage] = useState(() => {
    const stored = localStorage.getItem(LANGUAGE_KEY);
    return supportedLanguages.has(stored) ? stored : "zh-Hans";
  });

  useEffect(() => {
    const root = document.documentElement;
    let observer;
    let cancelled = false;
    document.documentElement.lang = language;
    document.documentElement.dataset.language = language;
    localStorage.setItem(LANGUAGE_KEY, language);

    loadConverter(language).then((converter) => {
      if (cancelled) return;
      observer = new MutationObserver((mutations) => {
        observer.disconnect();
        mutations.forEach((mutation) => {
          if (mutation.type === "characterData" && !isProtected(mutation.target)) {
            sourceText.set(mutation.target, mutation.target.nodeValue || "");
          }
          if (mutation.type === "attributes" && mutation.attributeName && !isProtected(mutation.target)) {
            let attributes = sourceAttributes.get(mutation.target);
            if (!attributes) {
              attributes = new Map();
              sourceAttributes.set(mutation.target, attributes);
            }
            attributes.set(mutation.attributeName, mutation.target.getAttribute(mutation.attributeName) || "");
          }
        });
        translateTree(root, converter);
        observer.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: translatedAttributes });
      });

      translateTree(root, converter);
      observer.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: translatedAttributes });
    });

    return () => {
      cancelled = true;
      observer?.disconnect();
    };
  }, [language]);

  return [language, setLanguage];
}

export function LanguageSelector({ language, setLanguage, compact = false }) {
  return createElement(
    "label",
    { className: `language-selector ${compact ? "compact" : ""}`, "data-language-fixed": true },
    createElement("span", null, "語言"),
    createElement(
      "select",
      { "aria-label": "Language / 語言", value: language, onChange: (event) => setLanguage(event.target.value) },
      createElement("option", { value: "zh-Hant" }, "繁體中文"),
      createElement("option", { value: "zh-Hans" }, "简体中文")
    )
  );
}
