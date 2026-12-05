// Local event fixture. No run, API calls or public deployment are created.
const fixture = [];
const roles = {
  pm: "pm",
  architect: "architect",
  designer: "designer",
  "eng-1": "engineer",
  "eng-2": "engineer",
  qa: "qa",
  reviewer: "reviewer",
  release: "release",
};
function emit(agent, type, data) {
  fixture.push({
    run: "demo-001",
    agent,
    role: roles[agent],
    type,
    data,
    ts: new Date(Date.UTC(2026, 11, 5, 8, 0, fixture.length * 7)).toISOString(),
  });
}
const tasks = {};
function task(id, title, owner, status = "todo", kind = "feature") {
  tasks[id] = { id, title, role: roles[owner], owner, status, kind };
  emit(owner, "task", { ...tasks[id] });
}
function update(id, status) {
  tasks[id].status = status;
  emit(tasks[id].owner, "task", { ...tasks[id] });
}
const msg = (agent, text) => emit(agent, "msg", { text });
// Finished work walks over to whoever needs it next, as on the real board.
function handoff(id, to) {
  const { owner, title } = tasks[id];
  emit(to, "handoff", { from: owner, to, taskId: id, title, eventId: id + "-" + to });
}
emit("pm", "msg", {
  idea: "Help foreigners in Tokyo find out how to get healthcare, with or without insurance",
  provider: "codex",
  text: "Opening the Tokyo healthcare guide brief.",
});
task("spec", "Define the healthcare guide criteria", "pm", "claimed");
msg("pm", "@architect SPEC.md covers four insurance situations, search and emergency help.");
update("spec", "done");
handoff("spec", "architect");
handoff("spec", "designer");
task("design", "Plan the coverage finder and search", "architect", "claimed");
task("tokens", "Design a calm, readable guide", "designer", "claimed");
msg("designer", "Clean cards, one teal accent, emergency numbers pinned at the top.");
update("design", "done");
update("tokens", "done");
handoff("design", "eng-1");
handoff("tokens", "eng-2");
task("finder", "Build the coverage finder and search", "eng-1", "claimed");
task("content", "Write the insurance and help pages", "eng-2", "claimed");
task("quality", "Verify acceptance criteria", "qa");
task("review", "Review the finished guide", "reviewer");
task("facts", "Check every fact against official sources", "reviewer");
task("ship", "Ship the guide", "release");
msg("architect", "@eng-1 Each situation is one card; search reads every card's keywords.");
msg("eng-2", "Writing steps for company insurance, NHI, travel insurance and no insurance.");
emit("eng-1", "tool", { name: "write_file", detail: "public/finder.js" });
emit("eng-2", "tool", { name: "write_file", detail: "public/guide.json" });
emit("eng-1", "cost", { provider: "codex", usd: null, tokens: 3120 });
emit("eng-2", "cost", { provider: "codex", usd: null, tokens: 2760 });
msg("eng-1", "The finder and search are ready for tests.");
update("finder", "done");
update("content", "done");
handoff("finder", "qa");
handoff("content", "qa");
update("quality", "claimed");
emit("qa", "gate", { name: "holdout", passed: 3, total: 4 });
task("fix", "Match 'NHI' and 'kokuho' in search", "eng-1", "claimed", "bug");
emit("qa", "handoff", {
  from: "qa",
  to: "eng-1",
  taskId: "fix",
  title: "Match 'NHI' and 'kokuho' in search",
  eventId: "fix-eng-1",
});
msg("qa", "@eng-1 Searching 'NHI' finds nothing. People use the short names.");
update("fix", "done");
handoff("fix", "qa");
emit("qa", "gate", { name: "holdout", passed: 4, total: 4 });
emit("eng-1", "gate", { name: "unit tests", passed: 6, total: 6 });
update("quality", "done");
handoff("quality", "reviewer");
update("review", "claimed");
update("facts", "claimed");
emit("reviewer", "tool", { name: "web_search", detail: "Tokyo Medical Information Site, JNTO, AMDA" });
msg("reviewer", "Phone numbers match official pages, but AMDA only answers on weekdays.");
task("hours", "Add AMDA's weekday hours and official links", "eng-2", "claimed", "bug");
emit("reviewer", "handoff", {
  from: "reviewer",
  to: "eng-2",
  taskId: "hours",
  title: "Add AMDA's weekday hours and official links",
  eventId: "hours-eng-2",
});
msg("reviewer", "@eng-2 Add AMDA's hours and a not-an-official-source notice linking the Tokyo site.");
update("hours", "done");
handoff("hours", "reviewer");
emit("reviewer", "gate", { name: "fact check", passed: 12, total: 12 });
update("facts", "done");
msg("reviewer", "Reviewed the guide. Every criterion passes and every fact cites an official page.");
update("review", "done");
handoff("review", "release");
update("ship", "claimed");
emit("release", "ship", {
  url: "./demo-preview.html",
  criteria: [
    { criterion: "Choose your insurance situation", test: "finder.paths", status: "passed" },
    { criterion: "Search in everyday words", test: "search.terms", status: "passed" },
    { criterion: "Find help in English", test: "contacts.english", status: "passed" },
    { criterion: "Emergency numbers always visible", test: "layout.emergency", status: "passed" },
    { criterion: "Facts match official sources", test: "review.facts", status: "passed" },
  ],
});
update("ship", "done");
export const demoEvents = fixture;
