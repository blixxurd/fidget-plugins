# w3.org

- **URL:** https://www.w3.org/WAI/media/av/transcripts/
- **Citation key:** [w381]
- **Quality:** primary
- **Angle/theme:** Images, media & text alternatives
- **Retrieval:** Fetched 2026-11-27 with curl (plain curl User-Agent; the desktop-browser User-Agent got a Cloudflare challenge); main content, verbatim; dropped the closing "Help improve this page" feedback block.

---

# Transcripts

in [Making Audio and Video Media Accessible](https://www.w3.org/WAI/media/av/)

Summary

Basic transcripts are a text version of the speech and non-speech audio information needed to understand the content. Descriptive transcripts also include text description of the visual information needed to understand the content. Descriptive transcripts are required to provide video content to people who are both Deaf and blind.

This page helps you understand and create transcripts.

## Introduction

Basic transcripts are a text version of the speech and non-speech audio information needed to understand the content.

*Who:* Basic transcripts are used by people who are Deaf, are hard of hearing, have difficulty processing auditory information, and others.

***Descriptive transcripts*** for videos also include visual information needed to understand the content.

*Who:* Descriptive transcripts are needed to provide audio and video content to people who are both Deaf and blind. They are also used by people who process text information better than audio and visual/pictorial information.

Ideally you provide a descriptive transcript, and then you do not need a separate basic transcript.

*Interactive transcripts* highlight text phrases as they are spoken. Users can select text in the transcript and go to that point in the video. This is a feature of the media player. It uses the captions file.

## Does My Media Need a Transcript?

**Short answer: Yes, descriptive transcripts are needed to meet the wide range of user needs**.

In some cases, transcripts are not required to meet WCAG standards. *(The Planning page of this resource introduces the [WCAG Standard](https://www.w3.org/WAI/media/av/planning/#wcag-standard).)*

Audio-only (e.g., podcast):

- For pre-recorded:

  - Transcripts are ***required*** at WCAG Level A.

- For live:

  - Transcripts are at WCAG Level AAA. Usually this needs to be a live text stream. If the audio follows a script, you can provide the text script.

Video-only (no audio content):

- For pre-recorded:

  - Descriptive transcript ***or*** audio description is ***required*** at WCAG Level A.

- For live:

  - A description of the visual information is needed. Usually it is a live text stream, rather than a transcript. It is not required in WCAG.

Video with audio content:

- For pre-recorded:

  - Transcripts are at WCAG Level AAA. (Captions are A.)

- For live:

  - A live stream separate from the media player is needed for people who cannot access the captions. It is not required in WCAG. (Captions are AA.)

**WCAG excerpts** with emphasis added, additions in [brackets], and links to more information in “Understanding WCAG”:

- [A 1.2.1 Audio-only and Video-only](https://www.w3.org/WAI/WCAG22/Understanding/audio-only-and-video-only-prerecorded.html) (Prerecorded): For prerecorded audio-only and prerecorded video-only media, the following are true…

  - Prerecorded Audio-only: An alternative for time-based media [transcript] is provided that presents equivalent information for prerecorded audio-only content.
  - Prerecorded Video-only: Either an alternative for time-based media [descriptive transcript] ***or*** an audio track [of description] is provided that presents equivalent information for prerecorded video-only content.

- [AAA 1.2.8 Media Alternative](https://www.w3.org/WAI/WCAG22/Understanding/media-alternative-prerecorded.html) (Prerecorded): An alternative for time-based media [transcript] is provided for all prerecorded synchronized media and for all prerecorded video-only media.
- [AAA 1.2.9 Audio-only](https://www.w3.org/WAI/WCAG22/Understanding/audio-only-live.html) (Live): An alternative for time-based media [live stream text or transcript] that presents equivalent information for live audio-only content is provided.

### Provide a Descriptive Transcript for Your Videos

Descriptive transcripts are needed by people who are Deaf-blind and others. (A bit more justification is in the Planning page: [Descriptive Transcripts](https://www.w3.org/WAI/media/av/planning/#descriptive-transcripts).) And **descriptive transcripts are easy and inexpensive to make** using captions and audio description that you already have to meet Level AA, as explained on this page.

## Process – Skills and Tools

The process for providing transcripts is basically:

1. Get a text version of the audio, called “transcribing”.
2. Format the transcript.
3. Put the transcript online, and make it easy for users to find the transcript from the audio or video file.

### If You Start with Captions

For videos, often transcribing the audio to text is done to create captions, as described in the [captions page](https://www.w3.org/WAI/media/av/captions/). Then the captions file is used to create the transcript.

Creating transcripts from caption files is easy with basic web skills and tools.

### If You Start with Transcribing

Transcribing an audio file takes quite a bit of time for people who don’t have the software and skill for it. Many organizations choose to outsource the transcribing. Guidance for doing it yourself (DIY) is in another page of this resource: [Transcribing Audio to Text](https://www.w3.org/WAI/media/av/transcribing/).

Once you have the transcription, creating the transcript is easy with basic web skills and tools.

## Creating Transcripts

If you already have captions, you can use that file to create the transcript. Most caption-editing tools provide an option to export a plain text transcript. Otherwise, you will need to delete the timestamps, or edit them per below.

If you don’t have captions, you’ll need transcription of the audio information. That’s addressed in another page of this resource: [Transcribing Audio to Text](https://www.w3.org/WAI/media/av/transcribing/).

Captions are generally written to be viewed along with the visual video. Transcripts should include important visual information for those not seeing the video. When you use captions to create transcripts, **usually you will need to add visual information to the transcript**, such as text that is in the video and speaker identification.

### Transcript File Format

Most transcripts on the web are provided in HTML. There is not a set design for transcripts. Different options and examples are described throughout the guidance below.

A transcript of a podcast can be simple text paragraphs with the speakers identified.

Example transcript of a podcast interview with two speakers (excerpt)

Rajwinder Kaur: Welcome to the podcast.

**Shawn Henry:** Thank you for this opportunity to share information about accessibility.

Rajwinder: Would you start by telling us a little about your role at W3C?

**Shawn:** I work within the Web Accessibility Initiative, W-A-I, pronounced "way".

A descriptive transcript can be in a table so that readers can easily read only the audio information down a column if they choose. A descriptive transcript example is below.

### Making Transcripts More Useful

Keep in mind that the main purpose of a transcript is to provide the information to people who cannot get it from the audio and/or video. That will help you know what to include and how to design it. Add information to make the transcript more useful. For example, add headings, links, a summary, and maybe time stamps, as described below. The following are optional, not requirements.

- **Put the information in logical paragraphs, lists, and sections**. If you’re starting with a captions file, you will probably combine several lines into paragraphs. For example, in the example excerpts below, 6 lines of captions are grouped into 2 paragraphs of text (in table cells).

- **Add navigation and clarifications:**

  - Add headings and links where it will make the transcript more usable. (This also helps with SEO, search engine optimization.) Here’s an [example with added links in short podcast transcript](https://www.w3.org/WAI/highlights/200606wcag2interview.html).
  - It is generally acceptable to add clarifying information, *as long as it is clear that it is not part of the actual audio* — for example, words added to a paragraph put in [brackets], or separate sections with headings “Introduction”, “Transcript”, “Resources”. Here’s an [example with added headings in long presentation transcript](https://www.w3.org/WAI/highlights/200706wcag2pres).

- **Indicate the speakers based on the type of content.** For example:

  - When there are multiple speakers, you could use hanging indents to make it easy to skim for a particular speaker.
  - When you want the focus on the interviewee’s answers and not the interviewer, you could bold the interviewee’s name so it stands out more clearly.

- **Include timestamps only when useful.** In many cases, including timestamps would be unnecessary clutter. If you do include them, they usually don’t need to be as granular as the captions, and do not need to include end times.

- **If starting with captions for video:** The video might have text information that was not included in the captions, for example, the title of the video or the name and title of people speaking. If you also have the description of visual information, it should already be in there. If not, you’ll need to review the video and see if there is text visually that wasn’t repeated in the captions, and add that to your transcript.

## Where to Put Transcripts

Make it is easy for users to know that a transcript is available and to get to the transcript. For example, put the transcript itself or a link to the transcript right under the video.

For media on your website, usually it’s best to include the transcript on the same page. Here’s an [example descriptive transcript at the bottom of same page with a video](https://www.w3.org/WAI/perspective-videos/captions/#transcript).

When your media is hosted elsewhere, you might have the transcript on a separate web page. Here’s an [example podcast transcript on separate page](https://www.w3.org/WAI/highlights/200606wcag2interview.html).

## Example Descriptive Transcript from Caption Files

Below is an example of caption files used to create a descriptive transcript.

Example caption file of audio information (excerpt)

```
00:00:08.120 --> 00:00:10.240
Video isn't just about pictures,

00:00:10.241 --> 00:00:12.040
it's also about sound.

00:00:12.160 --> 00:00:16.280
Without the audio, you would have to guess what this film is about.

00:00:23.140 --> 00:00:24.730
Frustrating isn't it?

00:00:24.731 --> 00:00:26.880
Not knowing what's going on.

00:00:29.620 --> 00:00:32.840
That's the situation for everyone who can't hear.

```

Example caption file of audio description of visual information (excerpt)

```
00:00:04.000 --> 00:00:07.980
<v Audio Descriptions> A man sitting at a desk starts watching a video on his computer. 

00:00:17.260 --> 00:00:20.780
<v Audio Descriptions> The video on his computer shows a person speaking to the camera.

00:00:20.780 --> 00:00:23.140
<v Audio Descriptions> It is playing with no audio.

00:00:26.880 --> 00:00:29.620
<v Audio Descriptions> The man watching the video has a hearing aid.

```

Example descriptive transcript from the caption files above (excerpt)

| Audio | Visual |
| --- | --- |
| Video isn't just about pictures, it's also about sound. Without the audio, you would have to guess what this film is about. | A man sitting at a desk starts watching a video on his computer. |
| [no sound] | The video on his computer shows a person speaking to the camera. It is playing with no audio. |
| Frustrating isn't it? Not knowing what's going on. That's the situation for everyone who can't hear. | The man watching the video has a hearing aid. |

**Notice that the single lines in the caption files have been grouped together in table cells.**
