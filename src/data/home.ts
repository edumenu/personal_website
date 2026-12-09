/**
 * Home page copy that is not derived from content or theme settings.
 *
 * The intro paragraph comes from the Admin Console (home.introLead); everything
 * here is the fixed voice of the page. Edit freely — these are plain strings.
 */
export const homeCopy = {
  /** The greeting line above the intro paragraph. */
  greeting: "Hi, I'm Edem.",
  /** Second intro line, after the Admin Console paragraph. */
  focus: 'Here I write practical guides on AWS, infrastructure, and the study process behind cloud certifications.',
  /** Heading above the guide list. */
  guidesHeading: 'Latest guides',
  /** How many guides the home list shows before pointing to the archive. */
  guidesLimit: 8,
  /** Link below the list. */
  allGuides: 'All guides',
  /** Label used by the Project tile on /projects/. */
  labels: {
    project: 'Project'
  }
} as const;
