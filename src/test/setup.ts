import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => cleanup());

// jsdom has no layout: scrolling is a no-op here instead of a "not implemented" error.
window.scrollTo = () => undefined;
Element.prototype.scrollIntoView ??= () => undefined;
