/** The number picked in the example panel, remembered while the visitor moves between pages. Nothing is stored. */
let chosen = "";
export const chosenNumber = () => chosen;
export function chooseNumber(id: string) { chosen = id; }
