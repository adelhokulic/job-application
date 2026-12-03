# Job Application Form

A multi-step job application form built with **React**, **React Hook Form**, **Zod** and **React-Bootstrap**. The form checks every field, keeps unfinished applications in the browser, shows a review page, and sends the application with the CV file to a test API.

**Live demo:** [job-application-phi-lilac.vercel.app](https://job-application-phi-lilac.vercel.app)

The visual style (colors, spacing, rounded corners) matches my [CV portfolio](https://github.com/adelhokulic/cv-portfolio), where this project is featured.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![React Hook Form](https://img.shields.io/badge/React_Hook_Form-7-EC5990?logo=reacthookform&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-4-3E67B1?logo=zod&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?logo=javascript&logoColor=black)
![React-Bootstrap](https://img.shields.io/badge/React--Bootstrap-2-7952B3?logo=bootstrap&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-Mobile_first-1572B6?logo=css3&logoColor=white)

---

## Features

### Four guided steps

| Step | Content |
| --- | --- |
| **1. Personal Information** | Full name, email, phone, city, LinkedIn (optional) |
| **2. Work Experience** | List of previous jobs: add or remove as many as needed |
| **3. Skills & Expectations** | Skills, years of experience, expected salary, cover letter, CV upload |
| **4. Review** | Summary of all data with an **Edit** button for each section, then submit |

### Validation

- Errors appear when a field loses focus, not while the user is still typing.
- Text values are trimmed before validation, so `"  John  "` is saved as `"John"`.
- The user can't move to the next step until the current step is valid.
- Going back to an earlier step keeps everything that was entered.

| Field | Rule |
| --- | --- |
| Full name, City | Required, no digits |
| Email | Required, valid email format |
| Phone | Digits only, must start with `+381`, `+387` or `+385` |
| LinkedIn | Optional, must start with `https://www.linkedin.com/` |
| Job dates | "From" is required and can't be in the future. "To" must come after "From" and can stay empty for a current job |
| Skills | At least 3 selected |
| Years of experience, Salary | Required numbers, can't be negative |
| Cover letter | At least 50 words, with a live word counter |
| CV | PDF only, max 2 MB |

### Submitting

On submit, the data is packed into `FormData` and sent with `fetch` to [httpbin.org](https://httpbin.org), a public test API that returns what it receives.

- Text fields are sent as plain values, `skills` and `jobs` as JSON strings, and the CV as a real PDF file.
- While the request is running, the submit button is disabled and shows "Submitting...".
- If the request fails (server error or no internet), an error message appears and all data stays in the form, so the user can try again.
- Only after a successful response is the form reset and the saved draft removed.

To see it in action, open DevTools → **Network**, submit the form and select the `post` request: **Payload** shows what was sent, **Response** shows what the server received.

### Extras

- **Saved progress:** the form is saved to `localStorage` on every change, so a page refresh doesn't lose any data. Broken or outdated saved data is caught with `try/catch`, so the form starts empty instead of crashing.
- **Step indicator:** numbered steps joined by a progress bar. Completed steps get a check mark, and the current step is highlighted.
- **Total experience:** calculated on the review page from the job dates. Overlapping jobs are merged first, so the same time is never counted twice. A job without an end date counts up to today.
- **Experience check:** if the entered "Years of experience" differs from the job history by more than a year, the review page shows a warning.
- **Word meter:** a small bar under the cover letter fills up and turns green at 50 words.
- **CV upload area:** a custom drop zone that shows the selected file name and turns red on error.
- **Smooth transitions:** each step fades in, and buttons and inputs react to hover and focus. Animations are turned off when the user prefers reduced motion.
- **Responsive layout:** built mobile first with the Bootstrap grid. Skills show in 2, 3 or 5 columns depending on screen width.

---

## Tech Stack

- **React 19**: function components and hooks (`useState`, `useEffect`)
- **React Hook Form**: `useForm`, `useFieldArray`, `trigger`, `watch`, `reset`, `isSubmitting`
- **Zod + @hookform/resolvers**: validation schemas connected to the form with `zodResolver`
- **React-Bootstrap / Bootstrap 5.3**: `Card`, `Form`, `InputGroup`, `Row`/`Col`, `ProgressBar`, `Alert`, `Badge`, `Button`
- **Fetch API + FormData**: sending form data and a file in one request
- **CSS**: Bootstrap CSS variables set to the portfolio color palette, plus custom styles for the step indicator, skills, upload area and animations
- **Create React App**: project setup and build

---

## Project Structure

```
src/
├── index.js                # Entry point, imports Bootstrap CSS
├── App.js                  # Form setup, step navigation, localStorage, submit with FormData
├── App.css                 # Theme colors and custom styles
├── components/
│   ├── ProgressBar.js      # Step indicator with Bootstrap ProgressBar
│   ├── StepPersonal.js     # Step 1
│   ├── StepExperience.js   # Step 2 (job list with useFieldArray)
│   ├── StepSkills.js       # Step 3 (word counter, CV upload)
│   ├── StepReview.js       # Step 4 (summary, total experience, experience check)
│   └── SuccessMessage.js   # Message shown after submit
└── validators/
    ├── zodValidators.js    # Zod schema for each step, combined into one form schema
    └── helpers.js          # Word count, shared by the schema and the live counter
```

All validation rules live in one place, `zodValidators.js`, instead of inside the components:

- Each step has its own schema (`personalValidator`, `experienceValidator`, `skillsValidator`), and they are combined into `applicationValidator` with `.shape`.
- The combined schema is passed to `useForm` through `zodResolver`, so `register` only connects inputs and holds no rules.
- `trigger(stepFields[step])` still validates only the fields of the current step.
- Cross-field rules, like "To" after "From", use `.refine` on the job object with a `path`, so the error appears under the right input.
- Repeated rules are small functions that return a schema (`textField`, `numberField`).

The schemas are plain JavaScript objects, so they can be tested with `safeParse` without rendering React.

React Hook Form and React-Bootstrap work together through `register`: its result is spread onto `Form.Control`, and the `isInvalid` prop shows the error state.

---

## Getting Started

**Requirements:** Node.js 18 or newer and npm. The project includes an `.npmrc` with `legacy-peer-deps=true`, because Create React App's optional TypeScript peer dependency conflicts with newer packages.

```bash
git clone https://github.com/adelhokulic/job-application.git
cd job-application
npm install
npm start
```

The app runs at [http://localhost:3000](http://localhost:3000).

To create a production build:

```bash
npm run build
```

---

## What I Practiced

- Building a multi-step form where each step is validated separately
- Writing validation as Zod schemas per step and connecting them to React Hook Form with `zodResolver`
- Cross-field validation with `.refine` and `path`, and combining schemas with `.shape`
- Managing a dynamic list of fields with `useFieldArray`
- Validating file uploads by type and size
- Saving form data in `localStorage` and restoring it on page load
- Calculating values from form data instead of storing them in state, including merging overlapping date ranges (sort + reduce)
- Reading `localStorage` safely with `try/catch` and lazy `useState` initialization, so it runs only once
- Sending a form with a file using `FormData` and `fetch`, with loading and error states
- Connecting React Hook Form with React-Bootstrap components
- Theming Bootstrap with CSS variables so the project matches the rest of my portfolio

---

## Author

**Adel Hokulić**
GitHub: [@adelhokulic](https://github.com/adelhokulic)
