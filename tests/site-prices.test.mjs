import assert from "node:assert/strict";
import test from "node:test";
import { fees, planName, plans, quote } from "../src/components/site/prices.ts";
import { answers, examples } from "../src/components/site/examples.ts";

test("public prices match the commercial offer of 1 January 2027", () => {
  assert.deepEqual(fees, { audit: 3900, source: 150, hour: 300 });
  assert.deepEqual(plans.map(plan => [plan.name, plan.price, plan.sources]), [["Start", 990, 2], ["Growth", 1900, 4], ["Plus", 3900, 8]]);
});

test("the price calculator picks the plan and adds extra sources", () => {
  const view = (...input) => { const { plan, extra, month, year } = quote(...input); return [plan.id, extra, month, year]; };
  assert.deepEqual(view(1, 2, "month"), ["start", 0, 990, 15780]);
  assert.deepEqual(view(1, 4, "month"), ["start", 2, 1290, 19380]);
  assert.deepEqual(view(1, 3, "week"), ["growth", 0, 1900, 26700]);
  assert.deepEqual(view(1, 6, "week"), ["growth", 2, 2200, 30300]);
  assert.deepEqual(view(3, 8, "month"), ["plus", 0, 3900, 50700]);
});

test("only known plans reach the contact form", () => {
  assert.equal(planName("growth"), "Growth");
  for (const value of [undefined, "Growth", "<b>", ["growth"]]) assert.equal(planName(value), undefined);
});

test("every example exists in both languages and keeps the same figures", () => {
  const ro = examples(ro => ro), en = examples((_, en) => en);
  assert.deepEqual(ro.map(item => [item.id, item.a, item.why.map(cause => cause[1])]), en.map(item => [item.id, item.a, item.why.map(cause => cause[1])]));
  for (const item of ro) assert(item.why.reduce((sum, cause) => sum + cause[1], 0) < item.a);
  const questions = answers(ro => ro);
  assert.equal(questions.length, 4);
  assert.deepEqual(questions.map(item => item[4]), [4, 3, 3, 0]);
  assert.deepEqual(answers((_, en) => en).map(item => [item[3].length, item[4]]), questions.map(item => [item[3].length, item[4]]));
});

test("every cause in the examples says why it happens and how to fix it", () => {
  for (const [index, label] of ["De reparat:", "The fix:"].entries()) {
    for (const example of examples((ro, en) => index === 0 ? ro : en)) {
      assert.equal(example.why.length, 2, example.id);
      for (const [, value, text] of example.why) {
        assert.ok(value > 0, example.id);
        assert.match(text, new RegExp(`^.+ ${label} .+$`), example.id);
      }
    }
  }
});
