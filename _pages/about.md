---
permalink: /
title: "About me"
excerpt: "About me"
author_profile: true
page_class: primary-page
redirect_from: 
  - /about/
  - /about.html
---

I am a fifth-year Ph.D. student in the Department of Computer Science at the University of Virginia, co-advised by [Prof. Jing Yang](https://jing-yang7.github.io/) and [Prof. Cong Shen](https://cshen317.github.io/). Previously, I received my B.Eng. degree in Computer Science and Technology from Tsinghua University and my M.S. degree in Computer Science from the University of Virginia, where I was advised by [Prof. Hongning Wang](https://coai.cs.tsinghua.edu.cn/hw-ai/). During my Ph.D., I have interned at Adobe, Amazon, and Z.ai. My latest CV is available [here](https://peter-peng-w.github.io/files/Resume.pdf).

## Research Interests

I study how large language models (LLMs) and LLM agents can keep improving after pretraining, and how to tell whether the gains are real.

Most of my recent work is on **reinforcement post-training** for reasoning and agentic tasks, where rewards are sparse. Compute also allows only a few rollouts per prompt and small batches, so the learning signal is noisy. To improve the model faster and further on that budget, I group prompts or tasks that need the same skill. Such prompts tend to succeed at similar rates, so each prompt's baseline can borrow strength from its group. My work on **RLHF and personalization** follows a similar idea: each user gives only a few preferences, so the users' reward models share a low-rank structure while each still adapts to its own user.

I am also interested in **LLM agents** that use tools and plan over many steps, in how they improve at test time by learning from rewards in context or deciding what to remember, and in measuring whether they do. On the trustworthiness side, I work on **fairness** in LLMs, building benchmarks and studying how context affects different groups in social and medical decisions.

<!-- - Efficient Reasoning: Designing framework for efficient reasoning to compress the wordy reasoning chain in o1-like models.
- LLM Alignment:  -->

## What's New

* 2026.09: My first-author paper **Skill-Coupled Policy Optimization with Calibrated Group-Wise Advantage Estimation (SCPO)**, which improves LLM reasoning through skill-aware advantage estimation, was accepted at **NeurIPS 2026**!
* 2026.05: Moved to the Bay Area and started my internship with Adobe’s Photoshop team, working on post-training the Photoshop agent!
* 2026.01: Our paper **Reward Is Enough: LLMs Are In-Context Reinforcement Learners** got accepted at ICLR 2026!
* 2025.08: Two papers got accepted at EMNLP 2025!
* 2025.05: Moved to NYC and started my internship at Amazon Ads Decision Science Team!
* 2025.01: One first-author paper on **Fairness in Large Language Models** is accepted at ICLR 2025 (🏆 <span style="color:red; font-weight:bold;">Spotlight</span>)!
* 2025.01: One co-authored paper on **Personalized RLHF** is accepted at AISTATS 2025!
* 2024.06: Returned to Beijing and started my internship at [Zhipu AI](https://www.zhipuai.cn/)!

## Misc

During my undergraduate studies, I was a member of the [Tsinghua University Chorus](https://www.arts.tsinghua.edu.cn/).


<!-- Publications
======
- **[SoLaR@NeurIPS'24 Spotlight]** On Demonstration Selection for Improving Fairness in Language Models  
  Song Wang, __Peng Wang__, Yushun Dong, Tong Zhou, Lu Cheng, Yangfeng Ji, Jundong Li

- **[SoLaR@NeurIPS'24]** CEB: Compositional Evaluation Benchmark for Fairness in Large Language Models [\[arXiv\]](https://arxiv.org/abs/2407.02408)  
  Song Wang\*, __Peng Wang\*__, Tong Zhou, Yushun Dong, Zhen Tan, Jundong Li 

- **[TheWebConf'22]** Graph-based Extractive Explainer for Recommendations [\[arXiv\]](https://arxiv.org/abs/2202.09730)  
  __Peng Wang\*__, Renqin Cai\*, Hongning Wang -->
