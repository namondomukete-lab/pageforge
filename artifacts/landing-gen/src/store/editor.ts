"use client";

import { create } from "zustand";

interface EditorState {
  html: string;
  title: string;
  isDirty: boolean;
  isSaving: boolean;
  isPublishing: boolean;
  viewMode: "split" | "preview" | "code";
  publishedSlug: string | null;

  setHtml: (html: string) => void;
  setTitle: (title: string) => void;
  setIsSaving: (isSaving: boolean) => void;
  setIsPublishing: (isPublishing: boolean) => void;
  setViewMode: (mode: "split" | "preview" | "code") => void;
  setPublishedSlug: (slug: string | null) => void;
  init: (data: { html: string; title: string; publishedSlug: string | null }) => void;
  markSaved: () => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  html: "",
  title: "",
  isDirty: false,
  isSaving: false,
  isPublishing: false,
  viewMode: "split",
  publishedSlug: null,

  setHtml: (html) => set({ html, isDirty: true }),
  setTitle: (title) => set({ title, isDirty: true }),
  setIsSaving: (isSaving) => set({ isSaving }),
  setIsPublishing: (isPublishing) => set({ isPublishing }),
  setViewMode: (viewMode) => set({ viewMode }),
  setPublishedSlug: (publishedSlug) => set({ publishedSlug }),
  init: ({ html, title, publishedSlug }) =>
    set({ html, title, publishedSlug, isDirty: false }),
  markSaved: () => set({ isDirty: false }),
}));
