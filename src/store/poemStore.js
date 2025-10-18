import { reactive } from 'vue';

const state = reactive({
  title: '',
  theme: '',
  form: 'jueju',
  content: '',
  drafts: []
});

function setTitle(v) { state.title = v; }
function setTheme(v) { state.theme = v; }
function setForm(v) { state.form = v; }
function setContent(v) { state.content = v; }
function addDraft() {
  const draft = { title: state.title, content: state.content, form: state.form, theme: state.theme, ts: Date.now() };
  state.drafts = [draft, ...state.drafts].slice(0, 20);
}
function loadDraft(index) {
  const d = state.drafts[index];
  if (!d) return;
  state.title = d.title;
  state.content = d.content;
  state.form = d.form;
  state.theme = d.theme;
}

export function usePoemStore() {
  return {
    get title() { return state.title; },
    get theme() { return state.theme; },
    get form() { return state.form; },
    get content() { return state.content; },
    get drafts() { return state.drafts; },
    setTitle, setTheme, setForm, setContent, addDraft, loadDraft
  };
}