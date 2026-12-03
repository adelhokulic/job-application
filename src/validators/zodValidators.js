import { z } from "zod";
import { countWords } from "./helpers";

const validPhoneInputs = ["+387", "+381", "+385"];

const numberField = (requiredMessage) =>
	z.number({ error: requiredMessage }).min(0, "Value cannot be negative");

const textField = (requiredMessage) =>
	z
		.string()
		.trim()
		.min(1, requiredMessage)
		.refine((value) => !/\d/.test(value), "Input cannot contain numbers");

export const personalValidator = z.object({
	fullName: textField("Full name is required"),
	email: z
		.string()
		.trim()
		.min(1, "E-mail is required")
		.regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address"),
	phone: z
		.string()
		.trim()
		.min(1, "Phone number is required")
		.regex(/^\+?[\d\s]+$/, "Phone can contain only numbers")
		.refine(
			(value) =>
				validPhoneInputs.some((validNum) => value.startsWith(validNum)),
			"Phone must start with +381, +387 or +385",
		),
	city: textField("City is required"),
	linkedin: z
		.string()
		.trim()
		.refine(
			(value) => value === "" || value.startsWith("https://www.linkedin.com/"),
			"LinkedIn link must start with https://www.linkedin.com/",
		),
});

const jobValidator = z
	.object({
		company: z.string().trim().min(1, "Company is required"),
		position: z.string().trim().min(1, "Position is required"),
		dateFrom: z
			.string()
			.min(1, "Date from is required")
			.refine(
				(value) => value <= new Date().toISOString().slice(0, 10),
				"Start date cannot be in the future",
			),
		dateTo: z.string(),
	})
	.refine((job) => job.dateTo === "" || job.dateTo > job.dateFrom, {
		message: "End date must be after start date",
		path: ["dateTo"],
	});

export const experienceValidator = z.object({
	jobs: z.array(jobValidator).default([]),
});

export const skillsValidator = z.object({
	skills: z
		.array(z.string(), { error: "Choose at least 3 skills" })
		.min(3, "Choose at least 3 skills"),
	yearsOfExperience: numberField("Years of experience are required"),
	expectedSalary: numberField("Expected salary is required"),
	coverLetter: z
		.string()
		.trim()
		.min(1, "Cover letter is required")
		.refine(
			(value) => countWords(value) >= 50,
			"Cover letter must have at least 50 words",
		),
	cvFile: z
		.any()
		.refine((files) => !!files?.[0], "Please upload your CV")
		.refine(
			(files) => files?.[0]?.type === "application/pdf",
			"Please upload a PDF file",
		)
		.refine(
			(files) => files?.[0]?.size <= 2 * 1024 * 1024,
			"File cannot be over 2 MB",
		),
});

export const applicationValidator = z.object({
	...personalValidator.shape,
	...experienceValidator.shape,
	...skillsValidator.shape,
});
