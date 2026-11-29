# github.com

- **URL:** https://github.com/w3c/wcag/commit/7d72cb56ab1b98f2947b051ccc716a6b01815dee
- **Citation key:** [github]
- **Quality:** primary
- **Angle/theme:** ARIA, accessible names & dynamic content
- **Retrieval:** Fetched 2026-11-27 with curl from the GitHub REST API (api.github.com/repos/w3c/wcag/commits/7d72cb5…) because the github.com commit page renders with JavaScript; commit message and all four file diffs, verbatim, except that the /cc handles and the three Co-authored-by lines (personal names and email addresses) are omitted.

---

## Update 4.1.3 Status Messages interpretation to cover `ariaNotify` (#5079)

Commit 7d72cb56ab1b98f2947b051ccc716a6b01815dee to w3c/wcag, committed 2026-05-11 (07:05:28 UTC).

### Commit message

```
While ideally we'd want to actually change the normative wording of the
SC (see https://github.com/w3c/wcag/pull/4952), if that fails for now,
this PR adds a note to 4.1.3 Status Messages understanding that
handwaves "when we say roles and properties, we also meant accessibility
API access". It also adds a new technique and working example
demonstrating the use of `ariaNotify`.

/cc [three GitHub handles omitted]

Previews:

*
https://deploy-preview-5079--wcag2.netlify.app/understanding/status-messages
(note at the end of "Intent")
* ARIA27
https://deploy-preview-5079--wcag2.netlify.app/techniques/aria/aria27
* working example
https://deploy-preview-5079--wcag2.netlify.app/working-examples/aria-notify-status-message/

---------

[three Co-authored-by lines omitted: personal names and email addresses removed]
```

### Changes

Showing 4 changed files with 233 additions and 11 deletions.

#### techniques/aria/ARIA27.html (added, +55 -0)

```diff
@@ -0,0 +1,55 @@
+<!DOCTYPE html>
+<html lang="en">
+  <head>
+      <meta charset="utf-8">
+      <title>Using ariaNotify to convey the status of a progress bar</title>
+  </head>
+  <body>
+    <h1>Using ariaNotify to convey the status of a progress bar</h1>
+    <section id="description">
+			<h2>Description</h2>
+      <p>This technique demonstrates how to use the <a href="https://w3c.github.io/aria/#ARIANotifyMixin"><code>ariaNotify</code> method</a> to programmatically convey the status of a file upload progress bar to assistive technologies.</p>
+    <div class="note">
+        <p>As of April 2026, <code>ariaNotify</code> is still <a　href="https://caniuse.com/mdn-api_document_arianotify">an experimental feature</a> in web browsers and assistive technologies.</p>
+        <p>Until it is more broadly supported, only use <code>ariaNotify</code> as a progressive enhancement in combination with other more reliable techniques such as <a href="../aria/ARIA25">ARIA25: Using an ARIA live region to convey the status of a progress bar</a>.</p>
+    </div>
+    </section>
+
+    <section id="example">
+			<h2>Example</h2>
+			<p>This example simulates the progress of uploading a document. The progress of the upload is communicated visually to the user with a progress bar. As the progress bar is updated, text is also explicitly passed to the <code>ariaNotify</code> method to trigger an announcement by screen readers.</p>
+
+			<p>The following code can also be seen as a <a href="../../working-examples/aria-notify-status-message/">working example</a>.</p>
+
+<pre><code class="language-javascript">&lt;div class=&quot;upload-container&quot;&gt;
+  &lt;p id=&quot;upload-progress-label&quot;&gt;Uploading document: &lt;strong&gt;report.pdf&lt;/strong&gt;&lt;/p&gt;
+  &lt;div
+    aria-labelledby=&quot;upload-progress-label&quot;
+    role=&quot;progressbar&quot;
+    aria-describedby=&quot;progress-text&quot;
+    aria-valuemin=&quot;0&quot;
+    aria-valuemax=&quot;100&quot;
+    aria-valuenow=&quot;0&quot;
+    id=&quot;upload-progress&quot;&gt;&lt;/div&gt;
+    &lt;button id=&quot;start-upload&quot; type=&quot;button&quot;&gt;Start Upload&lt;/button&gt;</code></pre>
+<pre><code class="language-javascript">document.ariaNotify("…");</code></pre>
+		</section>
+
+		<section id="tests">
+			<h2>Tests</h2>
+			<section class="test-procedure">
+				<h3>Procedure</h3>
+				<ol>
+					<li>Verify if the page contains a progress bar that dynamically changes to visually convey status information to the user.</li>
+					<li>Using a screen reader, check that updates to the progress bar are conveyed to the user, without focus being moved programmatically to the progress bar/the status message</li>
+				</ol>
+			</section>
+			<section class="test-results">
+				<h3>Expected Results</h3>
+				<ul>
+					<li>#1 and #2 are true.</li>
+				</ul>
+			</section>
+		</section>
+	</body>
+</html>
\ No newline at end of file
```

#### understanding/21/status-messages.html (modified, +14 -11)

```diff
@@ -16,7 +16,6 @@ <h2>In brief</h2>
 			<dt>What to do</dt><dd>Let assistive technology notify users about status changes that don't take focus.</dd>
 			<dt>Why it's important</dt><dd>People who do not see messages need to be informed about them.</dd>
 		</dl>
-  
 	</section>
     
 		<section id="intent">
@@ -25,12 +24,16 @@ <h2>Intent of this Success Criterion</h2>
 			<p>The intended beneficiaries are blind and low vision users of assistive technologies with screen reader capabilities. An additional benefit is that assistive technologies for users with cognitive disabilities may achieve an alternative means of indicating (or even delaying or suppressing) status messages, as preferred by the user.</p>
 			<p>The scope of this success criterion is specific to changes in content that involve status messages. A <a>status message</a> is a defined term in WCAG. There are two main criteria that determine whether something meets the definition of a status message:</p>
 			<ul>
-				<li> the message <q>provides information to the user on the success or results of an action, on the waiting state of an application, on the progress of a process, or on the existence of errors;</q></li>
-				<li> the message is not delivered via a change in context.</li>
+				<li>the message <q>provides information to the user on the success or results of an action, on the waiting state of an application, on the progress of a process, or on the existence of errors;</q></li>
+				<li>the message is not delivered via a change in context.</li>
 			</ul>
-			<p>Information can be added to pages which does not meet the definition of a status message. For example, the list of results obtained from a search are not considered a status update and thus are not covered by this success criterion. However, brief text messages displayed <em>about</em> the completion or status of the search, such as "Searching...", "18 results returned" or "No results returned" would be status updates if they do not take focus. Examples of status messages are given in the section titled <a href="#status-examples">Status Message Examples</a> below.</p>
+			<p>Information can be added to pages which does not meet the definition of a status message. For example, the list of results obtained from a search are not considered a status update and thus are not covered by this success criterion. However, brief text messages displayed <em>about</em> the completion or status of the search, such as "Searching...", "18 results returned" or "No results returned" would be status updates if they do not take focus or cause a page refresh. Examples of status messages are given in the section titled <a href="#status-examples">Status message examples</a> below.</p>
 
-			<p>This success criterion specifically addresses scenarios where new content is added to the page without changing the user's context. <a>Changes of context</a>, by their nature, interrupt the user by taking focus. They are already surfaced by assistive technologies, and so have already met the goal to alert the user to new content. As such, messages that involve changes of context do not need to be considered and are not within the scope of this success criterion. Examples of scenarios that add new content by changing the context are given in the section titled <a href="#excepted-examples">Examples of Changes That Are Not Status Messages</a> below.</p>
+			<p>This success criterion specifically addresses scenarios where new content is added to the page without changing the user's context. <a>Changes of context</a>, by their nature, interrupt the user by taking focus. They are already surfaced by assistive technologies, and so have already met the goal to alert the user to new content. As such, messages that involve changes of context do not need to be considered and are not within the scope of this success criterion. Examples of scenarios that add new content by changing the context are given in the section titled <a href="#excepted-examples">Examples of changes that are not status messages</a> below.</p>
+
+			<div class="note">
+				<p>While this criterion mentions <q>roles or properties</q>, it applies more generally to <a>programmatically determinable</a> ways to convey status messages, including direct access to accessibility APIs that result in assistive technology alerts/announcements.</p>
+			</div>
 		</section>
 		<section id="benefits">
 			<h2>Benefits</h2>
@@ -43,7 +46,7 @@ <h2>Benefits</h2>
 			<h2>Examples of Success Criterion 3.2.6</h2>
 			
 			<section class="example" id="status-examples">
-				<h3>Status Message Examples</h3>
+				<h3>Status message examples</h3>
 
 				<ul>
 					<li>After a user presses a Search button, the page content is updated to include the results of the search, which are displayed in a section below the Search button. The change to content also includes the message "5 results returned" near the top of this new content. This text is given an appropriate role for a status message. A screen reader announces, "Five results returned".</li>
@@ -57,8 +60,8 @@ <h3>Status Message Examples</h3>
 				</ul>
 			</section>
 			<section class="example">
-				<h3>Examples of Status Messages that Do Not Add New Text to the Screen</h3>
-			  <p>This success criterion was intentionally worded to apply primarily when visible text is added to (or becomes visible on) the page. The reason for this is that where new text is displayed, it is intended to be visible to all users. By providing a programmatic means of ensuring the text is also surfaced through assistive technologies, the success criterion provides the same information to users who cannot or may not see it. However, not all changes to content involve the addition of text to the screen. The following are all considerations relevant to this success criterion:</p>
+				<h3>Examples of status messages that do not add new text to the screen</h3>
+				<p>This success criterion was intentionally worded to apply primarily when visible text is added to (or becomes visible on) the page. The reason for this is that where new text is displayed, it is intended to be visible to all users. By providing a programmatic means of ensuring the text is also surfaced through assistive technologies, the success criterion provides the same information to users who cannot or may not see it. However, not all changes to content involve the addition of text to the screen. The following are all considerations relevant to this success criterion:</p>
 				<ul>
 					<li>Non-displayed text specific to AT users;</li>
 					<li>Modification of status text;</li>
@@ -80,13 +83,13 @@ <h4>Removal of status text</h4>
 					<p>In situations where status text is entirely removed, its absence may itself convey information about the status. The most obvious example of this is where a message is displayed that the system is "busy" or "waiting". For a sighted user, when this text disappears, it is normally an indication that the state is now available. However non-sighted users would be unaware of this change, unless the end of the waiting state results in a change of context for the user. Where updating the visible message (e.g., to "system available") is not feasible, the use of a non-visible status message, such as "system available", ensures equivalent status information is provided. See Sufficient Techniques for more discussion.</p>
 				</section>
 				<section>
-		      <h4>Non-textual status content</h4>
-		      <p>Changes in content are not restricted to text changes. Where an icon or sound indicates a status message, this information will be surfaced by the screen reader through a combination of two things: 1) existing WCAG requirements governing text alternatives (under <a href="non-text-content">Success Criterion 1.1.1 Non-Text Content</a>), and 2) the requirement of this current success criterion to supply an appropriate role.</p>
+					<h4>Non-textual status content</h4>
+					<p>Changes in content are not restricted to text changes. Where an icon or sound indicates a status message, this information will be surfaced by the screen reader through a combination of two things: 1) existing WCAG requirements governing text alternatives (under <a href="non-text-content">Success Criterion 1.1.1 Non-Text Content</a>), and 2) the requirement of this current success criterion to supply an appropriate role.</p>
 				</section>
 			</section>
 		
 			<section class="example" id="excepted-examples">
-				<h3>Examples of Changes That Are Not Status Messages</h3>
+				<h3>Examples of changes that are not status messages</h3>
 
 				<p>The following examples identify situations where no additional author action is necessary. All cases are excepted from this success criterion since they do not meet the definition of "status messages."</p>
 				<ul>
```

#### understanding/understanding.11tydata.js (modified, +1 -0)

```diff
@@ -1376,6 +1376,7 @@ export default function (data) {
                 and: ["ARIA22", "G193"],
                 andConjunction: "in combination with",
               },
+              "ARIA27",
             ],
           },
         ],
```

#### working-examples/aria-notify-status-message/index.html (added, +163 -0)

```diff
@@ -0,0 +1,163 @@
+<!DOCTYPE html>
+<html lang="en">
+  <head>
+    <meta charset="utf-8" />
+    <title>
+      Working example - Using ariaNotify to convey the status of a progress bar | WCAG 2
+    </title>
+    <meta name="viewport" content="width=device-width, initial-scale=1" />
+    <style>
+      :root {
+        --color-brand: #0054ae;
+        --color-progress: #1e2eb8;
+        background: #fff;
+        color: #000;
+        font: 100% / 1.5 sans-serif;
+      }
+
+      button {
+        background: var(--color-brand);
+        border: 1px solid transparent;
+        color: #fff;
+        font: inherit;
+        &[aria-disabled="true"] {
+          background: #e9e9e9;
+          color: #696969;
+          cursor: not-allowed;
+        }
+        &:focus-visible {
+          outline: 0.125rem solid var(--color-brand);
+          outline-offset: 0.125rem;
+        }
+      }
+
+      .upload-container {
+        max-inline-size: 25rem;
+        margin-block: 1.25rem;
+      }
+
+      #upload-progress {
+        --width: 0%;
+        background-color: #f0f0f0;
+        block-size: 1.25rem;
+        border: 1px solid #808080;
+        border-radius: 0.25rem;
+        max-inline-size: 31.25rem;
+        overflow: hidden;
+        position: relative;
+        &::before {
+          background-color: var(--color-progress);
+          block-size: 100%;
+          content: "";
+          inline-size: var(--width);
+          inset-block-start: 0;
+          inset-inline-start: 0;
+          position: absolute;
+          transition: inline-size 0.8s ease-in-out;
+        }
+        @media (prefers-reduced-motion: reduce) {
+          &::before {
+            transition: none;
+          }
+        }
+      }
+
+      #upload-progress-label {
+        margin-block-end: 0;
+      }
+
+      #progress-text {
+        font-size: 0.875em;
+        margin: 0;
+      }
+
+      #start-upload {
+        margin-block-start: 0.625rem;
+        padding: 0.5rem 1rem;
+      }
+
+      #feature-detect-warning {
+        color: #ED0000;
+        font-weight: bold;
+      }
+
+      .visually-hidden {
+        block-size: 1px;
+        border: 0;
+        clip: rect(0, 0, 0, 0);
+        inline-size: 1px;
+        margin: -1px;
+        overflow: hidden;
+        padding: 0;
+        white-space: nowrap;
+      }
+    </style>
+  </head>
+  <body>
+    <h1>Working example - Using <code>ariaNotify</code> to convey a status message</h1>
+    <p>
+      This working example relates to
+      <a href="../../techniques/aria/ARIA27.html">technique ARIA27</a>.
+    </p>
+
+    <p id="feature-detect-warning">Your browser does not support <code>ariaNotify</code>.</p>
+
+    <div class="upload-container">
+      <p id="upload-progress-label">Uploading document: <strong>report.pdf</strong></p>
+      <div
+        aria-labelledby="upload-progress-label"
+        role="progressbar"
+        aria-describedby="progress-text"
+        aria-valuemin="0"
+        aria-valuemax="100"
+        aria-valuenow="0"
+        id="upload-progress"
+      ></div>
+      <button id="start-upload" type="button">Start Upload</button>
+    </div>
+
+    <script>
+      (() => {
+        if ("ariaNotify" in document) {
+          document.getElementById("feature-detect-warning").setAttribute('hidden','hidden');
+        }
+
+        const progressBar = document.getElementById("upload-progress");
+        const startButton = document.getElementById("start-upload");
+        const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
+
+        // Non-uniform progress intervals: 0 → 15 → 35 → 70 → 90 → 100
+        const steps = [
+          { progress: 0, delay: 0 },
+          { progress: 15, delay: 800 },
+          { progress: 35, delay: 2000 },
+          { progress: 70, delay: 1500 },
+          { progress: 90, delay: 800 },
+          { progress: 100, delay: 1800 },
+        ];
+
+        function updateProgress(stepIndex) {
+          const { progress, delay } = steps[stepIndex];
+          const notificationDelay = reducedMotion.matches ? 0 : 800;
+
+          progressBar.ariaValueNow = progress;
+          progressBar.style.setProperty("--width", `${progress}%`);
+
+          setTimeout(() => {
+            document.ariaNotify(progress === 100 ? "Upload complete!" : `${progress}%`);
+          }, notificationDelay);
+
+          if (stepIndex + 1 < steps.length) {
+            setTimeout(() => updateProgress(stepIndex + 1), steps[stepIndex + 1].delay);
+          }
+        }
+
+        startButton.addEventListener("click", () => {
+          if (startButton.ariaDisabled === "true") return;
+          startButton.ariaDisabled = "true";
+          updateProgress(0);
+        });
+      })();
+    </script>
+  </body>
+</html>
```
