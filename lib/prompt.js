/**
 * @fileoverview Prompt utilities.
 * @author Pixel998
 */

//------------------------------------------------------------------------------
// Imports
//------------------------------------------------------------------------------

import { cancel, confirm, group, multiselect, select } from "@clack/prompts";
import process from "node:process";

//------------------------------------------------------------------------------
// Type Definitions
//------------------------------------------------------------------------------

/**
 * @import { ConfirmOptions, MultiSelectOptions, SelectOptions } from "@clack/prompts";
 * @typedef {Record<string, unknown>} Answers
 * @typedef {{
 *   name: string,
 *   skip?: (context: { answers: Answers }) => boolean,
 * } & (
 *   ({ type: "select" } & SelectOptions<string>) |
 *   ({ type: "multiselect" } & MultiSelectOptions<string>) |
 *   ({ type: "confirm" } & ConfirmOptions)
 * )} Question
 */

//------------------------------------------------------------------------------
// Helpers
//------------------------------------------------------------------------------

const prompts = { confirm, multiselect, select };

//------------------------------------------------------------------------------
// Public Interface
//------------------------------------------------------------------------------

/**
 * Prompts the user with a sequence of questions. Exits the process if the user cancels.
 * @param {Question[]} questions The questions.
 * @returns {Promise<Answers>} The collected answers.
 */
export function promptQuestions(questions) {
	const entries = questions.map(question => [
		question.name,
		async ({ results }) =>
			question.skip?.({ answers: results })
				? void 0
				: prompts[question.type](question),
	]);

	return group(Object.fromEntries(entries), {
		onCancel() {
			cancel("Operation canceled.");
			// eslint-disable-next-line n/no-process-exit -- exit gracefully on prompt cancellation
			process.exit(0);
		},
	});
}
