# Start here

Anamnesis makes reading active. You decide what matters and ask questions. The agent writes the links, notes and Anki cards.

## Set up once

1. Install [omp](https://omp.sh/docs/install). Anamnesis runs every AI step through it.
2. Open **Settings > Anamnesis**.
3. Under **omp authentication**, click **Log in** and sign in to Anthropic in the Terminal window that opens. You can paste an Anthropic API key below it instead.
4. Check **omp path**. It points at the omp it found. Change it if omp lives somewhere else.
5. Click each **Test** button. The omp test should say omp works. The Fileclass test should count the classes. The Anki test needs Anki open with the [AnkiConnect](https://ankiweb.net/shared/info/2055492159) add-on.

## Read the sample

1. Open **FPCV02-PinholePerspectiveProjection**. It is a lecture transcript with no properties yet.
2. Open the command palette and run **Anamnesis: Fill properties**. Rules and a model fill the note's properties. Fix anything wrong.
3. Mark a term. Wrap it in double brackets and add its kind, like `[[image plane]]^{definition}`. The kinds are definition, claim, argument, procedure, comparison, example, formula, person, diagram, question and thoughts. Each mark creates an empty Atomic note in **Atomic Notes**. Open it and choose **Fill with agent**, **Discuss first**, or write it yourself.
4. Ask a question. Highlight a passage and add the mark after it, like `==a passage you do not follow==^{question}`. A chat opens. The tutor explains first. Push with `/example`, `/simpler`, `/feynman` or `/check-understanding`. `/save` turns the chat into an Atomic note.
5. Run **Anamnesis: Finish reading this source**. The agent drafts cards only from Atomic notes you wrote in. Every card is kept unless you skip it.
6. Open Anki and review. Cards go to two presets: Memorize and Revisit. Cards you keep missing come back in the Anamnesis panel with a new angle.

## Your own notes

Put your own readings anywhere in this vault and follow the same steps. The `Templates` folder holds the Fileclass classes that Fill properties picks from.
