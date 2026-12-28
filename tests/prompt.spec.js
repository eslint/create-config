/**
 * @fileoverview Tests for prompt utilities.
 * @author Pixel998
 */

//------------------------------------------------------------------------------
// Requirements
//------------------------------------------------------------------------------

import { PassThrough } from "node:stream";
import { cancel } from "@clack/prompts";
import { afterEach, describe, expect, it, vi } from "vitest";
import { promptQuestions } from "../lib/prompt.js";
import {
	addJitiQuestion,
	installationQuestions,
	jsQuestions,
	langQuestions,
	mdQuestions,
} from "../lib/questions.js";

//------------------------------------------------------------------------------
// Type Definitions
//------------------------------------------------------------------------------

/**
 * @import { Answers, Question } from "../lib/prompt.js";
 */

//-------------------------------------------------------------------------------
// Helpers
//-------------------------------------------------------------------------------

vi.mock("@clack/prompts", async importOriginal => ({
	...(await importOriginal()),
	cancel: vi.fn(),
}));

const ENTER = "\r";
const SPACE = " ";
const CTRL_C = "\x03";

/**
 * Asks questions and answers each one by pressing keys, like a user would.
 * @param {Question[]} questions The questions to ask.
 * @param {Object<string, string>} [keys] The keys to press for each question name. Defaults to Enter.
 * @returns {Promise<Answers>} The answers to the questions.
 */
function answerQuestions(questions, keys = {}) {
	return promptQuestions(
		questions.map(question => {
			const input = new PassThrough();

			input.write(keys[question.name] ?? ENTER);

			return { ...question, input, output: new PassThrough() };
		}),
	);
}

//-------------------------------------------------------------------------------
// Tests
//-------------------------------------------------------------------------------

describe("promptQuestions()", () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it.each([
		{
			name: "langQuestions",
			questions: langQuestions,
			expected: { languages: ["javascript"], purpose: "problems" },
		},
		{
			name: "jsQuestions",
			questions: jsQuestions,
			expected: {
				moduleType: "esm",
				framework: "react",
				useTs: false,
				env: ["browser"],
				configFileLanguage: void 0,
			},
		},
		{
			name: "mdQuestions",
			questions: mdQuestions,
			expected: { mdType: "commonmark" },
		},
		{
			name: "addJitiQuestion",
			questions: addJitiQuestion,
			expected: { addJiti: true },
		},
		{
			name: "installationQuestions",
			questions: installationQuestions,
			expected: { executeInstallation: true, packageManager: "npm" },
		},
	])(
		"returns the default answers for $name",
		async ({ questions, expected }) => {
			expect(await answerQuestions(questions)).toStrictEqual(expected);
		},
	);

	it("asks for the config file language when TypeScript is used", async () => {
		const answers = await answerQuestions(jsQuestions, { useTs: "y" });

		expect(answers.useTs).toBe(true);
		expect(answers.configFileLanguage).toBe("js");
	});

	it("skips the package manager question when installation is declined", async () => {
		const answers = await answerQuestions(installationQuestions, {
			executeInstallation: "n",
		});

		expect(answers).toStrictEqual({
			executeInstallation: false,
			packageManager: void 0,
		});
	});

	it("allows choosing no environment", async () => {
		const { env } = await answerQuestions(jsQuestions, {
			env: SPACE + ENTER,
		});

		expect(env).toStrictEqual([]);
	});

	it("shows a message and exits with code 0 when a prompt is canceled", async () => {
		const exit = vi.spyOn(process, "exit").mockImplementation(() => {
			throw new Error("process.exit() was called");
		});

		await expect(
			answerQuestions(langQuestions, { purpose: CTRL_C }),
		).rejects.toThrow("process.exit() was called");
		expect(cancel).toHaveBeenCalledExactlyOnceWith("Operation canceled.");
		expect(exit).toHaveBeenCalledExactlyOnceWith(0);
	});
});
