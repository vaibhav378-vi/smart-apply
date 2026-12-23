# Technical Report: Resume Autofill for Cynbit's Application Form

## 1. Problem
The application form on cynbit.in (checked on the Business Development Intern role) has four sections with about 25 required inputs, all typed by hand. Most of this information is already in the applicant's resume. Retyping it takes time, invites typos and can make people abandon the form, especially on mobile. (The drop-off effect is an assumption; I had no analytics data.)

## 2. Solution
An "Upload resume" option at the top of the form that fills matching fields from a PDF.

- Fills only empty fields, so typed answers are never overwritten
- Highlights autofilled fields for the applicant to check
- Leaves gender and the application statement to the applicant
- Also adds a progress bar, "WhatsApp same as phone" and inline errors

## 3. Tech stack
| Part | Choice | Reason |
|---|---|---|
| UI | React | Component-based form with controlled state |
| API | Node + Express | Two small endpoints |
| Database | MongoDB (Mongoose) | Qualifications are a natural nested array |
| PDF text | pdfjs-dist | Runs on the server, no external service |
| Build | esbuild | Fast, minimal configuration |

Rule-based parsing was chosen over an AI API: it is free, needs no key, and resume data is not sent to a third party. The trade-off is lower accuracy on unusual layouts.

## 4. Implementation
1. `POST /api/parse-resume` accepts a PDF up to 2 MB and checks the file signature.
2. Text is rebuilt line by line using each fragment's position.
3. Patterns extract contact details and links; the Education section is split into one block per degree.
4. `POST /api/applications` validates again on the server and saves to MongoDB.

Privacy: the PDF is processed in memory and not stored. Saved demo records expire after 24 hours. There is no endpoint that reads applications back.

## 5. Results
- 3 parser unit tests pass
- Browser test with the fictional sample resume: 24 fields filled; after completing the rest, submission succeeded
- No horizontal overflow at 380 px width and no page errors
- These runs used in-memory storage. Verify MongoDB on the deployed app.

## 6. Limitations and next steps
- Scanned (image) PDFs are not supported; OCR could be added
- DOCX is not supported
- Two-column resumes may parse poorly
- Accuracy should be measured on a larger set of real layouts, with consent
- Production use needs rate limiting and authentication for any admin view
