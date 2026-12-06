// DASH-025: saved replies A to E from docs/business/emails-sq.md, with the owner's edits (/api/admin/replies).
export type Reply = { id: string; title: string; when: string; subject: string; after: string; text: string; default_text: string; edited: boolean };
export type ReplyLibrary = { groups: { key: string; title: string; items: Reply[] }[]; locked: { key: string; title: string; note: string } | null };
