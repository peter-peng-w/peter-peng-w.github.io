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

Most of my recent work is on **RL post-training** for reasoning and agentic tasks, where rewards are sparse. The compute budget also allows only a few rollouts per prompt and small batches, so the learning signal is noisy. To improve the model faster and further on that budget, I uncover the heterogeneity in post-training data and then model the correlations among tasks. I use this structure for baseline and value estimation, credit assignment, and data selection and synthesis. My work on **RLHF and personalization** follows a similar idea. Each user gives only a few preferences, so I let the users' reward models share a low-rank structure while each still adapts to its own user.

I am also interested in **LLM agents** that use tools and plan over many steps, in how they improve at test time by learning from rewards in context or deciding what to remember, and in measuring whether they do. On the trustworthiness side, I work on **fairness** in LLMs, building benchmarks and studying how context affects different groups in social and medical decisions.

<!-- - Efficient Reasoning: Designing framework for efficient reasoning to compress the wordy reasoning chain in o1-like models.
- LLM Alignment:  -->

## What's New

<!-- News, newest first. To add an item, copy an <li> line and change the date (YYYY.MM) and the text (HTML only, such as <strong> and <a href="...">: Markdown is not processed inside this block). Items dated within the last 12 months get a NEW badge (computed in the visitor's browser); older items go below "Earlier": scroll on computers, a "Show earlier news" button on touch screens. -->
<style>
.news { position: relative; max-height: 16em; overflow-y: auto; margin: .25em 0 1.3em; padding: 0 .9em; border: 1px solid #e3e8ea; border-radius: 8px; background: #fff; scrollbar-width: thin; scrollbar-color: #879398 transparent; }
.news:focus-visible { outline: 2px solid #2f7f93; outline-offset: 2px; }
.news li:focus-visible { outline: 2px solid #2f7f93; outline-offset: 3px; }
.news ul { list-style: none; margin: 0; padding: .8em 0 1.7em; }
.news li { display: grid; grid-template-columns: minmax(4.3em, max-content) minmax(0, 1fr); column-gap: .7em; margin: 0 0 .75em; }
.news__date { justify-self: start; align-self: start; margin-top: .2em; padding: 0 .45em; border-radius: 4px; background: #f1f4f5; color: #5e6e74; font-size: 12.5px; font-weight: 600; line-height: 1.65; font-variant-numeric: tabular-nums; white-space: nowrap; }
.news__new { display: inline-block; margin-right: .25em; outline: 1px solid transparent; padding: 0 .55em; border-radius: 999px; background: #27758a; color: #fff; font-size: 10.5px; font-weight: 700; letter-spacing: .07em; line-height: 1.75; text-transform: uppercase; vertical-align: .12em; }
.news li.is-first-old, .news li.is-first-old ~ li { color: #5b6d73; }
.news li.is-first-old { position: relative; margin-top: 1.5em; padding-top: .85em; border-top: 1px solid #e3e8ea; }
.news li.is-first-old::before { content: "Earlier"; position: absolute; top: -.8em; left: 0; padding-right: .6em; background: #fff; color: #66787e; font-size: 11px; font-weight: 700; letter-spacing: .08em; line-height: 1.5; text-transform: uppercase; }
.news::before { content: ""; position: sticky; top: 0; z-index: 1; display: block; height: .8em; margin-bottom: -.8em; background: linear-gradient(#fff, rgba(255, 255, 255, 0)); pointer-events: none; }
.news::after { content: ""; position: sticky; bottom: -2px; z-index: 1; display: block; height: 1.1em; margin-top: -1.1em; background: linear-gradient(rgba(255, 255, 255, 0), #fff calc(100% - 2px)); box-shadow: 0 2px 0 #fff; pointer-events: none; }
@supports selector(::-webkit-scrollbar) {
  .news { scrollbar-width: auto; scrollbar-color: auto; }
  .news::-webkit-scrollbar { width: 10px; }
  .news::-webkit-scrollbar-thumb { border: 2px solid #fff; border-radius: 10px; background: #879398; }
  .news::-webkit-scrollbar-thumb:hover { background: #6f7f85; }
}
.news__more { display: none; }
@media (max-width: 30em) {
  .news { padding: 0 .8em; }
  .news li { grid-template-columns: minmax(0, 1fr); row-gap: .2em; }
}
@media screen and (max-width: 30em), screen and (max-height: 30em), screen and (hover: none) and (pointer: coarse) {
  .news { max-height: none !important; overflow: visible; }
  .news::before, .news::after { display: none; }
  .news ul { padding-bottom: .1em; }
  .news:not(.is-open) li.is-old { display: none; }
  .news__more { display: block; width: 100%; min-height: 44px; margin: 0; padding: .5em 0; border: 0; border-top: 1px solid #e3e8ea; background: none; color: #1d6a7a; font: inherit; font-size: 13px; font-weight: 600; text-align: left; cursor: pointer; }
  .news__more:focus-visible { outline: 2px solid #2f7f93; outline-offset: 2px; }
  .news__more::after { content: "\25BE"; content: "\25BE" / ""; margin-left: .4em; }
  .news__more[aria-expanded="true"]::after { content: "\25B4"; content: "\25B4" / ""; }
}
@media print { .news { max-height: none !important; overflow: visible; } .news::before, .news::after { display: none; } .news__new { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
</style>
<div class="news" id="news" role="region" aria-label="What's New, newest first" tabindex="0">
<ul role="list">
<li><span class="news__date">2026.12</span> <span class="news__text">Our paper <strong>Is One Score Enough? Rethinking the Evaluation of Sequentially Evolving LLM Memory</strong> got accepted at ICLR 2027!</span></li>
<li><span class="news__date">2026.09</span> <span class="news__text">My first-author paper <strong>Skill-Coupled Policy Optimization with Calibrated Group-Wise Advantage Estimation (SCPO)</strong>, which improves LLM reasoning through skill-aware advantage estimation, was accepted at <strong>NeurIPS 2026</strong>!</span></li>
<li><span class="news__date">2026.05</span> <span class="news__text">Moved to the Bay Area and started my internship with Adobe’s Photoshop team, working on post-training the Photoshop agent!</span></li>
<li><span class="news__date">2026.01</span> <span class="news__text">Our paper <strong>Reward Is Enough: LLMs Are In-Context Reinforcement Learners</strong> got accepted at ICLR 2026!</span></li>
<li><span class="news__date">2025.08</span> <span class="news__text">Two papers got accepted at EMNLP 2025!</span></li>
<li><span class="news__date">2025.05</span> <span class="news__text">Moved to NYC and started my internship at Amazon Ads Decision Science Team!</span></li>
<li><span class="news__date">2025.01</span> <span class="news__text">One first-author paper on <strong>Fairness in Large Language Models</strong> is accepted at ICLR 2025 (🏆 <span style="color:red; font-weight:bold;">Spotlight</span>)!</span></li>
<li><span class="news__date">2025.01</span> <span class="news__text">One co-authored paper on <strong>Personalized RLHF</strong> is accepted at AISTATS 2025!</span></li>
<li><span class="news__date">2024.06</span> <span class="news__text">Returned to Beijing and started my internship at <a href="https://www.zhipuai.cn/">Zhipu AI</a>!</span></li>
</ul>
</div>
<script>
(function () {
  var box = document.getElementById('news');
  if (!box || !box.querySelector) { return; }
  /* No line comments (two slashes) in this script: the site's compress layout joins it onto one line. */
  var items = box.querySelectorAll('li'), now = new Date();
  var cur = now.getFullYear() * 12 + now.getMonth(), firstOld = null, nNew = 0, nDated = 0, lastW = 0;
  function tab() { if (box.scrollHeight > box.clientHeight + 1) { box.setAttribute('tabindex', '0'); } else { box.removeAttribute('tabindex'); } }
  for (var i = 0; i < items.length; i++) {
    var li = items[i], d = li.querySelector('.news__date'), m = d && /(\d{4})\D(\d{1,2})/.exec(d.textContent);
    if (d && d.parentNode === li && !li.querySelector('.news__text')) { var w = document.createElement('span'); w.className = 'news__text'; while (d.nextSibling) { w.appendChild(d.nextSibling); } li.appendChild(document.createTextNode(' ')); li.appendChild(w); } /* an item written without the text span gets one */
    if (!firstOld && (!m || cur - (m[1] * 12 + (m[2] - 1)) < 12)) { /* an undated item keeps its group instead of ending the new block */
      var t = li.querySelector('.news__text'), b = document.createElement('span');
      b.className = 'news__new'; b.textContent = 'New';
      if (m && t) { t.insertBefore(document.createTextNode(' '), t.firstChild); t.insertBefore(b, t.firstChild); t.normalize(); }
      li.className += ' is-new'; nNew++; if (m) { nDated++; }
    } else {
      li.className += ' is-old'; firstOld = firstOld || li;
    }
  }
  if (!firstOld || !nDated) { box.className += ' is-open'; tab(); window.addEventListener('resize', tab); return; } /* nothing to fold: show every item on touch screens too */
  firstOld.className += ' is-first-old';
  var more = document.createElement('button'), label = 'Show earlier news (' + (items.length - nNew) + ')';
  more.type = 'button'; more.className = 'news__more'; more.textContent = label; more.setAttribute('aria-expanded', 'false');
  more.onclick = function () {
    var open = !/\bis-open\b/.test(box.className), y0 = more.getBoundingClientRect().top;
    box.className = open ? box.className + ' is-open' : box.className.replace(/\s*\bis-open\b/, '');
    more.setAttribute('aria-expanded', String(open)); more.textContent = open ? 'Hide earlier news' : label;
    if (open) { firstOld.setAttribute('tabindex', '-1'); firstOld.focus(); } /* the revealed items come next for keyboard and screen-reader users */
    else { window.scrollBy(0, more.getBoundingClientRect().top - y0); } /* closing keeps the button where it was on screen */
  };
  box.appendChild(more);
  function fit() {
    if (box.clientWidth !== lastW) {
      lastW = firstOld.offsetParent ? box.clientWidth : 0;
      if (lastW) {
        var em = parseFloat(window.getComputedStyle(box).fontSize) || 15;
        box.style.maxHeight = Math.round(Math.max(Math.min(firstOld.offsetTop + 2.1 * em, 26 * em), 10 * em)) + 'px';
      }
    }
    tab();
  }
  fit();
  window.addEventListener('resize', fit);
  window.addEventListener('load', function () { lastW = 0; fit(); });
})();
</script>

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
