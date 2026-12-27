// Decides whether a message asks for a brand-new site or a change to the current one.
const KIND = "(website|web site|site|webpage|dashboard|landing page|web app|online store|store|shop|portfolio)";
const asksToBuild = new RegExp("\\b(create|build|make|design|generate|i want|i need|give me)\\b[^.!?]{0,30}?\\b(a|an|another|new)\\b[^.!?]{0,60}?\\b" + KIND + "\\b", "i");
const describesSite = new RegExp("^\\s*(a|an|another|new)\\b[^.!?]{0,60}?\\b" + KIND + "\\b", "i");
const pointsAtCurrent = /\b(add|change|update|remove|delete|fix|replace|move)\b|\b(this|my|the|current)\s+(website|site|page|dashboard|app)\b/i;

export function wantsNewSite(text) {
  const first = String(text).split(/[.!?\n]/)[0];
  if (pointsAtCurrent.test(first)) return false;
  return asksToBuild.test(first) || describesSite.test(first);
}
