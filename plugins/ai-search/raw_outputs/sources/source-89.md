# arxiv.org

- **URL:** https://arxiv.org/pdf/2311.09735v3
- **Citation key:** [arxiv2]
- **Quality:** primary
- **Angle/theme:** What AI systems read: rendering, structured data & content
- **Retrieval:** Fetched 2026-11-27 with curl (desktop browser User-Agent) as the 12-page PDF of arXiv 2311.09735v3 (dated 28 Jun 2024); text extracted with pdftotext, tables read from its -layout output. This is the same paper and version as [arxiv] (source-76, the HTML rendering, which holds the full text). Excerpt, verbatim except that line breaks are reflowed, words hyphenated across lines are rejoined, a running page header that splits Section 6's last paragraph is dropped, and the abstract's footnote marker is dropped. Kept: the title and arXiv line, the abstract, Section 6 with Table 5 and its caption, and Appendix C with Table 7 and its caption (Table 7 sits at the top of the page, above Appendix C, as here). Cut: the author block and every other part that names a person (authors, emails, the ACM reference format, running page headers and footers), the CCS concepts, keywords and copyright notice, Sections 1–5 and 7–10, Appendices A and B, Tables 1–4 and 6, the figures and listings, and the bibliography

---

arXiv:2311.09735v3 [cs.LG] 28 Jun 2024

# GEO: Generative Engine Optimization

## ABSTRACT

The advent of large language models (LLMs) has ushered in a new paradigm of search engines that use generative models to gather and summarize information to answer user queries. This emerging technology, which we formalize under the unified framework of generative engines (GEs), can generate accurate and personalized responses, rapidly replacing traditional search engines like Google and Bing. Generative Engines typically satisfy queries by synthesizing information from multiple sources and summarizing them using LLMs. While this shift significantly improves user utility and generative search engine traffic, it poses a huge challenge for the third stakeholder – website and content creators. Given the black-box and fast-moving nature of generative engines, content creators have little to no control over when and how their content is displayed. With generative engines here to stay, we must ensure the creator economy is not disadvantaged. To address this, we introduce Generative Engine Optimization (GEO), the first novel paradigm to aid content creators in improving their content visibility in generative engine responses through a flexible black-box optimization framework for optimizing and defining visibility metrics. We facilitate systematic evaluation by introducing GEO-bench, a large-scale benchmark of diverse user queries across multiple domains, along with relevant web sources to answer these queries. Through rigorous evaluation, we demonstrate that GEO can boost visibility by up to 40% in generative engine responses. Moreover, we show the efficacy of these strategies varies across domains, underscoring the need for domain-specific optimization methods. Our work opens a new frontier in information discovery systems, with profound implications for both developers of generative engines and content creators.

## 6 GEO IN THE WILD : EXPERIMENTS WITH DEPLOYED GENERATIVE ENGINE

| Method | Position-Adjusted Word Count | Subjective Impression |
| --- | --- | --- |
| No Optimization | 24.1 | 24.7 |
| Keyword Stuffing | 21.9 | 28.1 |
| Quotation Addition | 29.1 | 32.1 |
| Statistics Addition | 26.2 | 33.9 |

Table 5: Absolute impression metrics of GEO methods on GEO-bench with Perplexity.ai as GE. While SEO methods such as Keyword Stuffing perform poorly, our proposed GEO methods generalize well to multiple generative engines significanlty improve content visibility.

To reinforce the efficacy of our proposed Generative Engine Optimization methods, we evaluate them on Perplexity.ai, a real deployed Generative Engine with a large user base. Results are in Table 5. Similar to our generative engine, Quotation Addition performs best in Position-Adjusted Word Count with a 22% improvement over the baseline. Methods that performed well in our generative engine such as Cite Sources, Statistics Addition show improvements of up to 9% and 37% on the two metrics. Our observations, such as the ineffectiveness of traditional SEO methods like Keyword Stuffing, are further highlighted, as it performs 10% worse than the baseline. The results are significant for three reasons: 1) they underscore the importance of developing different Generative Engine Optimization methods to benefit content creators, 2) they highlight the generalizability of our proposed GEO methods on different generative engines, 3) they demonstrate that content creators can use our easy-to-implement proposed GEO methods directly, thus having a high real-world impact. We refer readers to Appendix C.1 for more details.

| | Position-Adjusted Word Count | | | Subjective Impression | | | | | | | |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Method | Word | Position | Overall | Rel. | Infl. | Unique | Div. | FollowUp | Pos. | Count | Average |
| Performance without Generative Engine Optimization | | | | | | | | | | | |
| No Optimization | 24.0 | 24.4 | 24.1 | 24.7 | 24.7 | 24.7 | 24.7 | 24.7 | 24.7 | 24.7 | 24.7 |
| Non-Performing Generative Engine Optimization methods | | | | | | | | | | | |
| Keyword Stuffing | 21.9 | 21.4 | 21.9 | 26.3 | 27.2 | 27.2 | 30.2 | 27.9 | 28.2 | 26.9 | 28.1 |
| Unique Words | 24.0 | 23.7 | 23.6 | 24.9 | 25.1 | 24.7 | 24.4 | 23.0 | 23.6 | 23.9 | 24.1 |
| High-Performing Generative Engine Optimization methods | | | | | | | | | | | |
| Authoritative | 25.6 | 25.7 | 25.9 | 28.9 | 30.9 | 31.2 | 31.7 | 31.5 | 26.9 | 29.5 | 30.6 |
| Fluency Optimization | 25.8 | 26.2 | 26.0 | 28.9 | 29.4 | 29.8 | 30.6 | 30.1 | 29.6 | 29.6 | 30.0 |
| Cite Sources | 26.6 | 26.9 | 26.8 | 19.8 | 20.7 | 19.5 | 18.9 | 20.0 | 18.5 | 18.9 | 19.0 |
| Quotation Addition | 28.8 | 28.7 | 29.1 | 31.4 | 31.9 | 31.9 | 32.3 | 31.4 | 31.7 | 30.9 | 32.1 |
| Statistics Addition | 25.8 | 26.6 | 26.2 | 31.6 | 33.4 | 34.0 | 33.7 | 34.0 | 33.3 | 33.1 | 33.9 |

Table 7: Performance improvement of GEO methods on GEO-bench with Perplexity.ai as generative engine. Compared to the baselines simple methods such as Keyword Stuffing traditionally used in SEO often perform worse. However, our proposed methods such as Statistics Addition and Quotation Addition show strong performance improvements across the board. The best performing methods improve upon baseline by 22% on Position-Adjusted Word Count and 37% on Subjective Impression.

## C RESULTS

We perform experiments on 5 random seeds and present results with statistical deviations in Table 6

### C.1 GEO in the Wild : Experiments with Deployed Generative Engine

We also evaluate our proposed Generative Engine Optimization methods on real-world deployed Generative Engine: Perplexity.ai. Since perplexity.ai does not allow the user to specify source URLs, we instead provide source text as file uploads to perplexity.ai while ensuring all answers are generated only using the file sources provided. We evaluate all our methods on a subset of 200 samples of our test set. Results using Perplexity.ai are shown in Table 7.
