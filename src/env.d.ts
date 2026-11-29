// Build flags that astro.config.mjs passes to the site code.
interface ImportMetaEnv {
  /** SHOW_DRAFTS=true: build the draft case studies (I-13, `make case-sample`). */
  readonly SHOW_DRAFTS: boolean;
}
