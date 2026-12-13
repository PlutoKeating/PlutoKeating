# 形体调整清单

按文件、媒体条件、选择器和属性去重。旧值取自 HEAD；新增标为 —。仅列形体声明，未计颜色、重复项目或第二主题的重复实例。

## Quetzalcoatl design system/tokens/typography.css

1. `:root / --qz-text-display`：`clamp(2.8rem, 5.2vw, 4.35rem)` → `clamp(3rem, 6vw, 5.5rem)`
2. `:root / --qz-text-monument`：`clamp(1.9rem, 3.4vw, 2.7rem)` → `clamp(2.15rem, 4vw, 3.4rem)`
3. `:root / --qz-text-title`：`clamp(1.75rem, 2.9vw, 2.35rem)` → `clamp(2rem, 3.5vw, 2.85rem)`
4. `:root / --qz-text-lead`：`clamp(1.02rem, 1.45vw, 1.16rem)` → `clamp(1.125rem, 1.7vw, 1.35rem)`
5. `:root / --qz-text-wordmark`：`1.28rem` → `1.4rem`
6. `:root / --qz-text-cell-title`：`1.05rem` → `1.2rem`
7. `:root / --qz-text-body`：`1rem` → `1.0625rem`
8. `:root / --qz-text-sm`：`0.94rem` → `1rem`
9. `:root / --qz-text-ui`：`0.9rem` → `0.975rem`
10. `:root / --qz-text-control`：`0.86rem` → `1rem`
11. `:root / --qz-text-caption`：`0.84rem` → `0.925rem`
12. `:root / --qz-text-meta`：`0.78rem` → `0.875rem`
13. `:root / --qz-text-micro`：`0.75rem` → `0.8125rem`

## Quetzalcoatl design system/tokens/scale.css

14. `:root / --qz-container`：`1180px` → `1240px`
15. `:root / --qz-container-nav`：`1260px` → `1320px`
16. `:root / --qz-gutter`：`2.25rem` → `clamp(2.25rem, 4vw, 3.5rem)`
17. `:root / --qz-nav-height`：`74px` → `80px`
18. `:root / --qz-section-pad`：`7.5rem` → `clamp(6rem, 10vw, 9rem)`
19. `:root / --qz-section-pad-compact`：`4.5rem` → `5rem`
20. `:root / --qz-section-head-gap`：`3.25rem` → `clamp(2.5rem, 5vw, 4rem)`
21. `:root / --qz-control-height`：`—` → `2.75rem`

## Quetzalcoatl design system/components/components.css

22. `.qz-nav-links > a / display`：`—` → `inline-flex`
23. `.qz-nav-links > a / align-items`：`—` → `center`
24. `.qz-nav-links > a / min-height`：`—` → `var(--qz-control-height)`
25. `.qz-menu-trigger / gap`：`0.35rem` → `0.5rem`
26. `.qz-menu-trigger / padding`：`0.25rem 0.6rem` → `0.4rem 0.75rem`
27. `.qz-menu-trigger / min-height`：`—` → `var(--qz-control-height)`
28. `.qz-menu-trigger svg / width`：`11px` → `0.85em`
29. `.qz-menu-trigger svg / height`：`11px` → `0.85em`
30. `.qz-menu-popover / min-width`：`158px` → `11rem`
31. `.qz-menu-popover / padding`：`0.3rem` → `0.4rem`
32. `.qz-menu-item / padding`：`0.42rem 0.65rem` → `0.5rem 0.8rem`
33. `.qz-menu-item / min-height`：`—` → `var(--qz-control-height)`
34. `.qz-menu-item / font-size`：`0.82rem` → `var(--qz-text-ui)`
35. `.qz-menu-item-meta / font-size`：`0.7rem` → `var(--qz-text-micro)`
36. `.qz-btn-white / font-size`：`var(--qz-text-caption)` → `var(--qz-text-control)`
37. `.qz-btn-white / padding`：`0.56rem 1.1rem` → `0.65rem 1.35rem`
38. `.qz-btn-white / min-height`：`—` → `var(--qz-control-height)`
39. `.qz-btn-outline / gap`：`0.45rem` → `0.6rem`
40. `.qz-btn-outline / padding`：`0.62rem 1.15rem` → `0.65rem 1.35rem`
41. `.qz-btn-outline / min-height`：`—` → `var(--qz-control-height)`
42. `.qz-btn-outline svg / width`：`15px` → `1.1em`
43. `.qz-btn-outline svg / height`：`15px` → `1.1em`
44. `.qz-link-arrow / gap`：`0.4rem` → `0.6rem`
45. `.qz-link-arrow / font-size`：`0.92rem` → `var(--qz-text-control)`
46. `.qz-link-arrow / padding`：`0.55rem 0.75rem` → `0.65rem 0.875rem`
47. `.qz-link-arrow / min-height`：`—` → `var(--qz-control-height)`
48. `.qz-link-arrow svg / width`：`15px` → `1.1em`
49. `.qz-link-arrow svg / height`：`15px` → `1.1em`
50. `.qz-btn-copy / gap`：`0.3rem` → `0.45rem`
51. `.qz-btn-copy / padding`：`0.22rem 0.5rem` → `0.4rem 0.7rem`
52. `.qz-btn-copy / min-height`：`—` → `var(--qz-control-height)`
53. `.qz-btn-copy svg / width`：`0.85em` → `1em`
54. `.qz-btn-copy svg / height`：`0.85em` → `1em`
55. `.qz-segment / padding`：`0.32rem 0.8rem` → `0.5rem 0.95rem`
56. `.qz-segment / min-height`：`—` → `var(--qz-control-height)`
57. `.qz-input / gap`：`0.6rem` → `0.75rem`
58. `.qz-input / padding`：`0 0.85rem` → `0 1rem`
59. `.qz-input svg / width`：`15px` → `1.125rem`
60. `.qz-input svg / height`：`15px` → `1.125rem`
61. `.qz-input input / min-height`：`2.5rem` → `var(--qz-control-height)`
62. `.qz-input input / line-height`：`—` → `1.5`
63. `.qz-command-bar / padding-block`：`—` → `0.5rem`
64. `.qz-command-bar / padding-inline`：`—` → `1.5rem 0.5rem`
65. `.qz-action-stack / gap`：`0.9rem` → `1.125rem`
66. `.qz-stage-pane / padding`：`2rem 2.1rem 2.75rem` → `2.25rem 2.25rem 3rem`
67. `.qz-stage-pane / gap`：`1.5rem` → `1.75rem`
68. `.qz-choice / padding`：`0.9rem` → `1rem`
69. `.qz-choice-head / margin-bottom`：`0.3rem` → `0.5rem`
70. `.qz-choice p / line-height`：`1.45` → `1.6`

## site/input.css

71. `.overview-figure / font-size`：`1.5rem` → `clamp(1.45rem, 2.4vw, 2rem)`
72. `.portrait / padding-bottom`：`4.5rem` → `clamp(2.5rem, 5vw, 4rem)`
73. `.portrait img / aspect-ratio`：`1.55` → `8 / 5`
74. `.catalog-count / margin-inline-start`：`0.9rem` → `.55em`
75. `.catalog-count / vertical-align`：`0.5em` → `middle`
76. `.catalog .qz-section-head / margin-bottom`：`1.5rem` → `clamp(1.25rem, 2.5vw, 2rem)`
77. `.catalog-toolbar / gap`：`1rem 1.5rem` → `.45rem 1rem`
78. `.search-control / gap`：`0.9rem` → `.65rem`
79. `.search-control .qz-input / width`：`17rem` → `clamp(11rem, 17vw, 16rem)`
80. `#result-count / min-width`：`5.5em` → `5em`
81. `.project-section / margin-bottom`：`4.5rem` → `clamp(3rem, 5vw, 4.75rem)`
82. `.section-heading / gap`：`1.5rem` → `.75rem 1.25rem`
83. `.section-heading / margin-bottom`：`1.25rem` → `1rem`
84. `.section-heading h3 / gap`：`0.7rem` → `.5em`
85. `.section-heading h3 / font-size`：`1.35rem` → `clamp(1.3rem, 2vw, 1.7rem)`
86. `.project-card / padding`：`1.5rem` → `clamp(1.25rem, 2vw, 2rem)`
87. `.project-card:has(.project-title:focus-visible) / outline-offset`：`-1px` → `-2px`
88. `.project-meta / gap`：`1rem` → `.25rem .75rem`
89. `.project-meta / margin-bottom`：`0.9rem` → `1rem`
90. `.project-card h4 / font-size`：`1.15rem` → `clamp(1.18rem, 1.65vw, 1.45rem)`
91. `.project-title / gap`：`1rem` → `.65em`
92. `.project-title svg / width`：`15px` → `.86em`
93. `.project-title svg / height`：`15px` → `.86em`
94. `.project-card .card-description / margin-bottom`：`1.5rem` → `1.15rem`
95. `.project-card .card-description / line-height`：`1.75` → `1.65`
96. `.project-bottom / gap`：`0.75rem` → `.35rem .75rem`
97. `.stats-images / gap`：`0.7rem` → `1rem`
98. `.qz-hero .qz-lead / max-inline-size`：`—` → `38ch`
99. `.qz-hero .qz-lead / text-wrap`：`—` → `pretty`
100. `.overview-figure / font-variant-numeric`：`—` → `tabular-nums`
101. `.catalog-count / white-space`：`—` → `nowrap`
102. `.catalog-toolbar / padding-block`：`—` → `.5rem`
103. `.catalog-toolbar / margin-bottom`：`—` → `clamp(1.5rem, 3vw, 2.5rem)`
104. `.search-control .qz-input / min-width`：`—` → `0`
105. `#project-search / min-width`：`—` → `0`
106. `#result-count / font-variant-numeric`：`—` → `tabular-nums`
107. `.section-heading p / max-inline-size`：`—` → `45ch`
108. `.section-heading p / text-wrap`：`—` → `pretty`
109. `.project-meta / flex-wrap`：`—` → `wrap`
110. `.project-card .card-description / max-inline-size`：`—` → `52ch`
111. `.project-bottom / flex-wrap`：`—` → `wrap`
112. `.project-bottom .qz-link-arrow / padding-block`：`—` → `.5rem`
113. `#empty-state / padding-block`：`—` → `clamp(2.5rem, 6vw, 5rem)`
114. `.activity-chart / padding-block`：`—` → `clamp(1.2rem, 3vw, 2.5rem)`
115. `.stats-images / align-content`：`—` → `center`
116. `.contact-key / min-height`：`—` → `44px`
117. `.contact-key / padding-inline`：`—` → `clamp(.9rem, 3vw, 1.6rem)`
118. `(max-width: 720px) .site-header .qz-nav-links / gap`：`—` → `clamp(.55rem, 2vw, .95rem)`
119. `(max-width: 720px) .site-header .qz-nav-links / font-size`：`—` → `.875rem`
120. `(max-width: 720px) .site-header .qz-nav-links a / display`：`—` → `inline-flex`
121. `(max-width: 720px) .site-header .qz-nav-links a / align-items`：`—` → `center`
122. `(max-width: 720px) .site-header .qz-nav-links a / min-height`：`—` → `44px`
123. `(max-width: 720px) .category-nav / width`：`—` → `100%`
124. `(max-width: 720px) .category-nav .category-link / min-height`：`—` → `44px`
125. `(max-width: 720px) .category-nav .category-link / padding-inline`：`—` → `.8rem`
126. `(max-width: 720px) .category-nav .category-link / font-size`：`—` → `.9rem`
127. `(max-width: 720px) #project-search / font-size`：`—` → `1rem`
128. `(max-width: 720px) .project-card / padding`：`1.25rem 0.25rem` → `1.35rem .85rem`
129. `.project-grid / border-block-width`：`—` → `2px`
130. `.project-card:has(.project-title:focus-visible) / outline-width`：`—` → `2px`
131. `(max-width: 600px) .category-nav / display`：`—` → `grid`
132. `(max-width: 600px) .category-nav / grid-template-columns`：`—` → `repeat(3,minmax(0,1fr))`
133. `(max-width: 600px) .category-nav .category-link / justify-content`：`—` → `center`
134. `(max-width: 600px) .category-nav .category-link / padding-inline`：`—` → `.15rem`
135. `(max-width: 420px) .site-header .qz-nav-inner / flex-wrap`：`—` → `wrap`
136. `(max-width: 420px) .site-header .qz-nav-inner / height`：`—` → `auto`
137. `(max-width: 420px) .site-header .qz-nav-inner / gap`：`—` → `0 .65rem`
138. `(max-width: 420px) .site-header .qz-brand / font-size`：`—` → `1rem`
139. `(max-width: 420px) .site-header .qz-brand / min-height`：`—` → `36px`

