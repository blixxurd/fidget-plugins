# commoncrawl.org

- **URL:** https://commoncrawl.org/about
- **Citation key:** [commoncrawl2]
- **Quality:** primary
- **Angle/theme:** The AI crawler landscape
- **Retrieval:** Fetched 2026-11-27 with curl (desktop browser User-Agent); main content, verbatim except that people's names are replaced with "[name removed]". Left out: site navigation and footer, the logo images on the collaborator list (their names and links are kept), and the crawl statistics table, which the page embeds in an iframe rather than serving as text

---

# About

[Read about the Increase of Common Crawl citations in academic research](https://commoncrawl.org/blog/the-increase-of-common-crawl-citations-in-academic-research)

## Overview

\>10 PiB

Total archive size

~2B+

Pages per crawl

12,000+

Research citations

64%

LLMs trained on Common Crawl data

Common Crawl is a nonprofit 501(c)(3) organisation that crawls the web and freely provides its archives and datasets to the public. Founded in 2007 by [name removed], we maintain an open repository of web crawl data collected since 2008, totalling more than 10 petabytes. Crawls are published approximately once a month, each typically containing more than two billion web pages.

The dataset is hosted on [Amazon Web Services through its Open Data Sponsorship Program](https://aws.amazon.com/opendata/open-data-sponsorship-program/) and can be downloaded at no cost. It has been cited in over 12,000 research papers and has become one of the most widely used sources of training data for large language models.

Common Crawl is a member of the [International Internet Preservation Consortium (IIPC)](https://netpreserve.org/) and a partner in the [End of Term Web Archive](https://eotarchive.org/), which preserves US federal government websites during presidential transitions.

## History

### Founding and early operations

**2007**

[name removed] founded Common Crawl. [name removed] had previously co-founded [Applied Semantics](https://en.wikipedia.org/wiki/Applied_Semantics), which Google acquired in 2003, its technology was incorporated into Google AdSense. His goal was to make web-scale crawl data available to researchers lacking resources for their own crawling infrastructure.

**2008**

Common Crawl began collecting data using a custom [Hadoop](https://hadoop.apache.org/)-based crawler with a PageRank implementation.

**2012**

Amazon Web Services began hosting Common Crawl's data through its [Open Data Sponsorship Program](https://aws.amazon.com/opendata/open-data-sponsorship-program/). The search engine blekko donated crawl metadata gathered between February and October 2012 to improve crawl quality and reduce spam.

**2013**

Common Crawl replaced their custom crawler with a system based on [Apache Nutch](https://nutch.apache.org/), designated CCBot. The organisation switched from ARC to [WARC format](https://iipc.github.io/warc-specifications/) (ISO 28500) beginning with the November 2013 crawl. Companies such as TinEye were building products on Common Crawl data by this point.

**2019**

Google's [Colossal Clean Crawled Corpus (C4)](https://huggingface.co/datasets/allenai/c4), constructed from a single Common Crawl snapshot, was used to train the T5 language model series, marking the beginning of Common Crawl's central role in AI development.

**2020**

[OpenAI's GPT-3 paper](https://arxiv.org/abs/2005.14165) reported that the majority of its training tokens were derived from filtered Common Crawl data, drawing widespread attention to the dataset.

**2023**

[name removed], creator of the blekko search engine and founder of the [Open Directory Project](https://en.wikipedia.org/wiki/DMOZ), became Executive Director. The organisation expanded its staff, public engagement, and research collaborations.

**2024**

Common Crawl joined the [End of Term Web Archive](https://eotarchive.org/) as a partner, contributing to the preservation of US federal government websites during the 2024–2025 presidential transition.

## Technical Infrastructure

### CCBot

Our web crawler, [CCBot](/ccbot), is based on [Apache Nutch](https://nutch.apache.org/) and identifies itself via the User-Agent string CCBot. CCBot obeys [robots.txt](https://www.robotstxt.org/) directives and rate-limits its requests to individual servers. Crawls process approximately three billion pages per cycle.

CCBot uses [Harmonic Centrality](https://en.wikipedia.org/wiki/Centrality#Harmonic_centrality), a graph-theoretic measure of a node's proximity to the structural core of the web, to prioritise URLs for crawling. This metric is computed from our [Web Graph](/web-graphs) data and is used alongside [PageRank](https://en.wikipedia.org/wiki/PageRank).

### Data Formats

**WARC (Web ARChive)**

Raw crawl data including full HTTP responses, compliant with [ISO 28500](https://www.iso.org/standard/68004.html). Append-only and immutable once written.

**WAT (Web Archive Transformation)**

Metadata extracted from WARC records, including HTTP headers and link graphs.

**WET (WARC Encapsulated Text)**

Plaintext content extracted from crawled HTML, suitable for NLP tasks.

**Indexes**

Monthly release index files in the [CDXJ Index](/cdxj-index) and [URL Index](/url-index), the latter (previously called the "Columnar Index") queryable with [Amazon Athena](https://aws.amazon.com/athena/).

### Web Graphs

Common Crawl publishes host-level and domain-level [Web Graphs](/web-graphs) derived from the hyperlink structure of our crawls, with computed Harmonic Centrality and PageRank values for each node. A [list of releases](https://index.commoncrawl.org/web-graphs-index.html) is available on our S3 bucket.

Harmonic Centrality ranks are calculated via [HyperBall](https://webgraph.di.unimi.it/docs/it/unimi/dsi/webgraph/algo/HyperBall.html), part of the [WebGraph framework](https://webgraph.di.unimi.it/) developed at the University of Milan by [name removed].

Statistics for our Web Graphs can be found on the [cc-webgraph-statistics](https://commoncrawl.github.io/cc-webgraph-statistics/) page.

### Hosting

Common Crawl's data is stored in the AWS us-east-1 (N. Virginia) region under the [AWS Open Data Sponsorship Program](https://aws.amazon.com/opendata/open-data-sponsorship-program/). Data can be accessed via [Amazon S3](https://registry.opendata.aws/commoncrawl/) or through [Common Crawl's index server](https://index.commoncrawl.org/). We also publish experimental data products on [Hugging Face](https://huggingface.co/datasets/commoncrawl), including the Common Crawl Citations dataset and crawl statistics.

### Crawl Statistics

The table below shows the latest six crawls and their respective statistics. Further information can be found in the [cc-crawl-statistics](https://commoncrawl.github.io/cc-crawl-statistics/) page.

### Role in AI Development

Common Crawl data, typically after filtering and processing by third parties, has been a primary training data source for many large language models. A [2024 Mozilla Foundation study](https://foundation.mozilla.org/en/research/library/generative-ai-training-data/common-crawl/) described the dataset as having "laid the infrastructural foundation" for the generative AI boom, and found that at least 64% of 47 large language models published between 2019 and 2023 were trained on filtered versions of Common Crawl data.

#### GPT-3

OpenAI · 2020

More than 80% of training tokens derived from filtered Common Crawl data.

#### C4 / T5

Google · 2019

C4 constructed by applying quality filters to a single Common Crawl snapshot.

#### LLaMA

Meta · 2023

Used Common Crawl data processed through the [CCNet pipeline](https://github.com/facebookresearch/cc_net).

#### BLOOM

BigScience · 2022

Used the [OSCAR corpus](https://oscar-project.org/), derived from Common Crawl.

#### Pythia

EleutherAI

Used Pile-CC, a filtered Common Crawl subset within [The Pile](https://pile.eleuther.ai/) dataset.

#### Falcon

Technology Innovation Institute

Used [RefinedWeb](https://huggingface.co/datasets/tiiuae/falcon-refinedweb), processed from Common Crawl.

A [2025 paper at COLM](https://openreview.net/forum?id=a6QsOjr3wo) found that compliance with robots.txt web crawling opt-outs does not degrade general knowledge acquisition in LLMs, reporting a close-to-zero "Data Compliance Gap."

### Derived Datasets

| Dataset | Creator | Year | Description |
| --- | --- | --- | --- |
| [C4](https://huggingface.co/datasets/allenai/c4) | Google | 2019 | Filtered subset used to train the T5 model series |
| [OSCAR](https://oscar-project.org/) | Inria / Sorbonne | 2019 | Multilingual corpus classified by language |
| [CCNet](https://github.com/facebookresearch/cc_net) | Meta AI | 2019 | Monolingual extraction and deduplication pipeline |
| [Pile-CC](https://pile.eleuther.ai/) | EleutherAI | 2020 | Filtered subset within The Pile dataset |
| [MADLAD-400](https://arxiv.org/abs/2309.04662) | Google | 2023 | 3T token monolingual dataset covering 400+ languages |
| [RefinedWeb](https://huggingface.co/datasets/tiiuae/falcon-refinedweb) | TII | 2023 | Deduplicated dataset for Falcon models |
| [FineWeb](https://huggingface.co/datasets/HuggingFaceFW/fineweb) | Hugging Face | 2024 | Refined filtering pipeline for LLM pre-training |
| [CommonLID](https://huggingface.co/datasets/commoncrawl/CommonLID) | CC / MLCommons / EleutherAI / JHU | 2026 | Language ID benchmark covering 109 languages |

#### Multilingual Initiatives

Common Crawl has undertaken several efforts to expand the linguistic diversity of its dataset. In December 2024, we launched the [Web Languages Project](https://github.com/commoncrawl/web-languages) to address the overrepresentation of English-language content, inviting speakers of Languages Other Than English (LOTE) to submit URLs via a public GitHub repository.

In early 2026, the organization released [CommonLID](https://huggingface.co/datasets/commoncrawl/CommonLID), a language identification benchmark for web data covering 109 languages, developed with [MLCommons](https://mlcommons.org/), [EleutherAI](https://www.eleuther.ai/), and [Johns Hopkins University](https://www.jhu.edu/) through community annotation of over 350,000 lines of web text.

## Organization

### Governance and funding

[name removed] serves as Chairman of the Board. Primary funding comes from the [name removed] Family Foundation. As of 2026, the organization has approximately 18 [staff members](/team).

### Collaborators

- [AI Alliance](https://thealliance.ai)
- [Allen Institute for AI](https://allenai.org)
- [Alliance for Responsible Data Collection](https://responsibledatacollection.org)
- [Andreessen Horowitz](https://a16z.com)
- [Barcelona Supercomputing Center](https://www.bsc.es)
- [Computer & Communications Industry Association](https://ccianet.org)
- [Constellation](https://constellationnetwork.io)
- [Creative Commons](https://creativecommons.org)
- [EleutherAI](https://www.eleuther.ai)
- [End of Term Web Archive](https://eotarchive.org)
- [High Performance Language Technologies](https://hplt-project.org)
- [Hugging Face](https://huggingface.co)
- [Inria](https://www.inria.fr)
- [International Internet Preservation Consortium](https://netpreserve.org)
- [Internet Archive](https://archive.org)
- [Kearney](https://www.kearney.com)
- [Linux Foundation](https://www.linuxfoundation.org)
- [NVIDIA](https://www.nvidia.com)
- [Occiglot](https://occiglot.eu)
- [OpenEuroLLM](https://openeurollm.eu)
- [Open Language Data Initiative](https://oldi.org)
- [OpenMined](https://openmined.org/?utm_source=commoncrawl&utm_medium=referral&utm_campaign=partner_page)
- [Open Web Search](https://openwebsearch.eu)
- [PyTorch](https://pytorch.org)
- [SIGWAC](https://www.sigwac.org.uk)
- [Software Heritage](https://www.softwareheritage.org)
- [Tola Capital](https://tolacapital.com)
- [Valyu](https://www.valyu.network)

Common Crawl [collaborates with many organizations](/collaborators). If you're interested in becoming a collaborator, please [get in touch](/contact-us).
