(function () {
  'use strict';

  function hasText(value) {
    return typeof value === 'string' && value.trim().length > 0;
  }

  function appendHighlightedText(parent, text) {
    if (!hasText(text)) {
      return;
    }
    var str = text.trim();
    var pattern = /\[\[([^\]]+)\]\]/g;
    var lastIndex = 0;
    var match;

    while ((match = pattern.exec(str)) !== null) {
      if (match.index > lastIndex) {
        parent.appendChild(document.createTextNode(str.slice(lastIndex, match.index)));
      }
      parent.appendChild(createEl('mark', {
        className: 'hl',
        text: match[1]
      }));
      lastIndex = pattern.lastIndex;
    }

    if (lastIndex < str.length) {
      parent.appendChild(document.createTextNode(str.slice(lastIndex)));
    }
  }

  function createEl(tag, options) {
    var node = document.createElement(tag);
    if (!options) {
      return node;
    }
    if (options.className) {
      node.className = options.className;
    }
    if (options.text !== undefined) {
      node.textContent = options.text;
    }
    if (options.attrs) {
      Object.keys(options.attrs).forEach(function (key) {
        node.setAttribute(key, options.attrs[key]);
      });
    }
    return node;
  }

  function getCurrentPage() {
    var fromBody = document.body && document.body.dataset.page;
    if (
      fromBody === 'home' ||
      fromBody === 'work' ||
      fromBody === 'about' ||
      fromBody === '404'
    ) {
      return fromBody;
    }
    var path = window.location.pathname.toLowerCase();
    if (path.endsWith('/work.html') || path.endsWith('work.html')) {
      return 'work';
    }
    if (path.endsWith('/about.html') || path.endsWith('about.html')) {
      return 'about';
    }
    if (path.endsWith('/404.html') || path.endsWith('404.html')) {
      return '404';
    }
    return 'home';
  }

  var PANEL_DEFS = [
    { id: 'home', label: 'Home' },
    { id: 'work', label: 'Work' },
    { id: 'about', label: 'About' },
    { id: 'contact', label: 'Contact' }
  ];

  var carouselState = null;

  function prefersReducedMotion() {
    return Boolean(
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function isCarouselMode() {
    return Boolean(
      window.matchMedia &&
      window.matchMedia('(min-width: 47.5rem)').matches
    );
  }

  function getScrollBehavior() {
    return prefersReducedMotion() ? 'auto' : 'smooth';
  }

  function setDocumentTitle(data, currentPage) {
    var siteName = data && data.site && hasText(data.site.name) ? data.site.name.trim() : '';
    var pageTitles = {
      home: siteName,
      work: siteName ? 'Work \u2014 ' + siteName : 'Work',
      about: siteName ? 'About \u2014 ' + siteName : 'About',
      contact: siteName ? 'Contact \u2014 ' + siteName : 'Contact',
      '404': siteName ? 'Page not found \u2014 ' + siteName : 'Page not found'
    };
    var title = pageTitles[currentPage] || siteName;
    if (hasText(title)) {
      document.title = title;
    }
  }

  function renderHeader(data, activeId, is404) {
    var header = document.getElementById('site-header');
    if (!header) {
      return;
    }

    var fragment = document.createDocumentFragment();
    var site = (data && data.site) || {};
    var siteName = hasText(site.name) ? site.name.trim() : '';
    var prefix = is404 ? 'index.html' : '';

    if (siteName) {
      var brandLink = createEl('a', {
        className: 'site-name',
        text: siteName,
        attrs: { href: prefix + '#home' }
      });
      if (!is404) {
        brandLink.addEventListener('click', function (event) {
          if (carouselState && isCarouselMode()) {
            event.preventDefault();
            goToPanel('home', { focusHeading: false });
          }
        });
      }
      fragment.appendChild(brandLink);
    }

    var navItems = [
      { page: 'home', label: 'Home', href: prefix + '#home' },
      { page: 'work', label: 'Work', href: prefix + '#work' },
      { page: 'about', label: 'About', href: prefix + '#about' },
      { page: 'contact', label: 'Contact', href: prefix + '#contact' }
    ];

    var nav = createEl('nav', {
      className: 'site-nav',
      attrs: { 'aria-label': 'Primary' }
    });
    var list = createEl('ul');

    navItems.forEach(function (item, index) {
      var li = createEl('li');
      if (index > 0) {
        li.appendChild(createEl('span', {
          className: 'nav-sep',
          text: '\u00b7',
          attrs: { 'aria-hidden': 'true' }
        }));
      }
      var attrs = {
        href: item.href,
        'data-nav-target': item.page
      };
      if (!is404 && item.page === activeId) {
        attrs['aria-current'] = 'true';
      }
      var link = createEl('a', {
        text: item.label,
        attrs: attrs
      });

      if (!is404) {
        link.addEventListener('click', function (event) {
          if (carouselState && isCarouselMode()) {
            event.preventDefault();
            goToPanel(item.page, { focusHeading: false });
          }
        });
      }

      li.appendChild(link);
      list.appendChild(li);
    });

    nav.appendChild(list);
    fragment.appendChild(nav);
    header.replaceChildren(fragment);
  }

  function createLinkList(links, className) {
    var list = createEl('ul', { className: className });
    links.forEach(function (item) {
      var li = createEl('li');
      var attrs = { href: item.href };
      if (item.target) {
        attrs.target = item.target;
      }
      if (item.rel) {
        attrs.rel = item.rel;
      }
      if (item.ariaLabel) {
        attrs['aria-label'] = item.ariaLabel;
      }
      var a = createEl('a', {
        text: item.label,
        attrs: attrs
      });
      li.appendChild(a);
      list.appendChild(li);
    });
    return list;
  }

  function createWindowFrame(image) {
    if (!image || !hasText(image.src)) {
      return null;
    }

    var figure = createEl('figure', { className: 'window' });
    var bar = createEl('div', { className: 'window-bar' });

    var dots = createEl('span', {
      className: 'window-dots',
      attrs: { 'aria-hidden': 'true' }
    });
    dots.appendChild(createEl('span', { className: 'window-dot window-dot--red' }));
    dots.appendChild(createEl('span', { className: 'window-dot window-dot--yellow' }));
    dots.appendChild(createEl('span', { className: 'window-dot window-dot--green' }));
    bar.appendChild(dots);

    if (hasText(image.label)) {
      bar.appendChild(createEl('span', {
        className: 'window-address',
        text: image.label.trim()
      }));
    }

    figure.appendChild(bar);

    var imgWidth = Number(image.width) > 0 ? String(Number(image.width)) : '1280';
    var imgHeight = Number(image.height) > 0 ? String(Number(image.height)) : '800';
    var imgAlt = hasText(image.alt) ? image.alt.trim() : '';

    figure.appendChild(createEl('img', {
      attrs: {
        src: image.src.trim(),
        alt: imgAlt,
        loading: 'lazy',
        width: imgWidth,
        height: imgHeight
      }
    }));

    return figure;
  }

  function getHeroImages(projects) {
    var all = [];
    projects.forEach(function (project) {
      if (project && Array.isArray(project.images)) {
        var valid = project.images.filter(function (img) {
          return img && hasText(img.src);
        });
        if (valid.length > 0) {
          all.push(valid);
        }
      }
    });

    if (all.length === 0) {
      return [];
    }

    var selected = [all[0][0]];
    if (all.length > 1) {
      selected.push(all[1][0]);
    } else if (all[0].length > 1) {
      selected.push(all[0][1]);
    }
    return selected;
  }

  function startTaglineRotation(phraseEl, words) {
    if (!phraseEl || words.length <= 1) {
      return;
    }
    var reduceQuery = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduceQuery && reduceQuery.matches) {
      return;
    }

    var currentIndex = 0;
    var fadeTimer = null;
    var intervalId = window.setInterval(function () {
      if (!document.body.contains(phraseEl)) {
        window.clearInterval(intervalId);
        return;
      }
      if (reduceQuery && reduceQuery.matches) {
        phraseEl.classList.remove('is-fading');
        phraseEl.textContent = words[0];
        window.clearInterval(intervalId);
        return;
      }
      phraseEl.classList.add('is-fading');
      fadeTimer = window.setTimeout(function () {
        currentIndex = (currentIndex + 1) % words.length;
        phraseEl.textContent = words[currentIndex];
        phraseEl.classList.remove('is-fading');
      }, 350);
    }, 3500);

    if (reduceQuery && typeof reduceQuery.addEventListener === 'function') {
      reduceQuery.addEventListener('change', function (event) {
        if (event.matches) {
          window.clearInterval(intervalId);
          if (fadeTimer) {
            window.clearTimeout(fadeTimer);
          }
          phraseEl.classList.remove('is-fading');
          phraseEl.textContent = words[0];
        }
      });
    }
  }

  function renderHome(main, data) {
    var site = (data && data.site) || {};
    var projects = Array.isArray(data && data.projects) ? data.projects : [];
    var skills = Array.isArray(data && data.skills) ? data.skills : [];
    var heroImages = getHeroImages(projects);
    var hasHeroImages = heroImages.length > 0;

    var hero = createEl('section', {
      className: hasHeroImages ? 'hero' : 'hero hero--text-only'
    });
    var heroWrap = createEl('div', { className: 'wrap hero-grid' });
    var heroText = createEl('div', { className: 'hero-text' });
    var revealStep = 0;

    function applyReveal(el) {
      el.classList.add('hero-reveal');
      el.style.setProperty('--reveal-delay', String(revealStep * 80) + 'ms');
      revealStep += 1;
      return el;
    }

    if (hasText(site.greeting)) {
      heroText.appendChild(applyReveal(createEl('p', {
        className: 'hero-greeting',
        text: site.greeting.trim()
      })));
    }

    var taglineWords = Array.isArray(site.tagline_words)
      ? site.tagline_words.filter(hasText).map(function (w) { return w.trim(); })
      : [];
    if (taglineWords.length === 0 && hasText(site.tagline_italic)) {
      taglineWords = [site.tagline_italic.trim()];
    }
    var hasTagline = hasText(site.tagline_lead) || taglineWords.length > 0;

    if (hasText(site.name)) {
      var h1 = createEl('h1', {
        className: hasTagline ? 'hero-title hero-title--with-tagline' : 'hero-title',
        text: site.name.trim(),
        attrs: { tabindex: '-1' }
      });
      heroText.appendChild(applyReveal(h1));
    }

    if (hasTagline) {
      var tagline = createEl('p', { className: 'hero-tagline' });
      tagline.appendChild(document.createTextNode('\u2014 '));
      if (hasText(site.tagline_lead)) {
        tagline.appendChild(document.createTextNode(site.tagline_lead.trim() + ' '));
      }
      if (taglineWords.length > 0) {
        var phraseEl = createEl('em', {
          className: 'tagline-phrase',
          text: taglineWords[0],
          attrs: { 'aria-live': 'off' }
        });
        tagline.appendChild(phraseEl);
        tagline.appendChild(createEl('span', {
          className: 'sr-only',
          text: ' (' + taglineWords.join(', ') + ')'
        }));
        startTaglineRotation(phraseEl, taglineWords);
      }
      heroText.appendChild(applyReveal(tagline));
    }

    if (hasText(site.hero_note)) {
      var heroNote = createEl('p', { className: 'hero-note' });
      appendHighlightedText(heroNote, site.hero_note);
      heroText.appendChild(applyReveal(heroNote));
    }

    if (heroText.childNodes.length > 0) {
      heroWrap.appendChild(heroText);
    }

    if (hasHeroImages) {
      var heroMedia = createEl('div', { className: 'hero-frames' });
      var primaryFrame = createWindowFrame(heroImages[0]);
      if (primaryFrame) {
        primaryFrame.classList.add('hero-frame-primary');
        heroMedia.appendChild(primaryFrame);
      }
      if (heroImages.length > 1) {
        var secondaryFrame = createWindowFrame(heroImages[1]);
        if (secondaryFrame) {
          secondaryFrame.classList.add('hero-frame-secondary');
          heroMedia.appendChild(secondaryFrame);
        }
      }
      if (heroMedia.childNodes.length > 0) {
        heroWrap.appendChild(heroMedia);
      }
    }

    if (heroWrap.childNodes.length > 0) {
      hero.appendChild(heroWrap);
      main.appendChild(hero);
    }

    var allSkills = [];
    skills.forEach(function (group) {
      if (group && Array.isArray(group.items)) {
        group.items.forEach(function (item) {
          if (hasText(item)) {
            allSkills.push(item.trim());
          }
        });
      }
    });

    if (allSkills.length > 0) {
      var tickerText = allSkills.join(' / ') + ' / ';
      var tickerSection = createEl('section', {
        className: 'skills-ticker',
        attrs: {
          'aria-label': 'Skills',
          tabindex: '0'
        }
      });
      var tickerTrack = createEl('div', { className: 'skills-ticker-track' });
      tickerTrack.appendChild(createEl('span', {
        className: 'skills-ticker-copy',
        text: tickerText
      }));
      tickerTrack.appendChild(createEl('span', {
        className: 'skills-ticker-copy',
        text: tickerText,
        attrs: { 'aria-hidden': 'true' }
      }));
      tickerSection.appendChild(tickerTrack);
      main.appendChild(tickerSection);
    }

    if (projects.length > 0) {
      var workSection = createEl('section', {
        className: 'section',
        attrs: { 'aria-labelledby': 'selected-work-heading' }
      });
      var workWrap = createEl('div', { className: 'wrap section-grid' });

      var heading = createEl('h2', {
        className: 'section-label',
        text: 'Selected work',
        attrs: { id: 'selected-work-heading' }
      });
      workWrap.appendChild(heading);

      var body = createEl('div', { className: 'section-body' });
      var list = createEl('ul', { className: 'project-list' });

      var projectIndex = 0;
      projects.forEach(function (project) {
        if (!project || !hasText(project.title)) {
          return;
        }
        projectIndex += 1;
        var numStr = (projectIndex < 10 ? '0' : '') + String(projectIndex);

        var row = createEl('li', { className: 'project-row' });
        row.appendChild(createEl('span', {
          className: 'project-num',
          text: numStr
        }));

        var rowContent = createEl('div', { className: 'project-row-content' });
        rowContent.appendChild(createEl('h3', {
          className: 'project-title',
          text: project.title.trim()
        }));

        if (Array.isArray(project.stack)) {
          var stackItems = project.stack
            .filter(hasText)
            .map(function (item) { return item.trim(); });
          if (stackItems.length > 0) {
            rowContent.appendChild(createEl('p', {
              className: 'project-stack',
              text: stackItems.join(' \u00b7 ')
            }));
          }
        }

        if (hasText(project.short)) {
          rowContent.appendChild(createEl('p', {
            className: 'project-short',
            text: project.short.trim()
          }));
        }

        var linkAttrs = { href: '#work' };
        if (hasText(project.id)) {
          linkAttrs['data-project-id'] = project.id.trim();
        }
        var viewLink = createEl('a', {
          className: 'project-link',
          attrs: linkAttrs
        });
        viewLink.addEventListener('click', function (event) {
          if (carouselState && isCarouselMode()) {
            event.preventDefault();
            goToPanel('work', {
              focusHeading: false,
              innerId: linkAttrs['data-project-id'] || null
            });
          } else if (linkAttrs['data-project-id']) {
            var target = document.getElementById(linkAttrs['data-project-id']);
            if (target) {
              event.preventDefault();
              target.scrollIntoView({ behavior: getScrollBehavior(), block: 'start' });
            }
          }
        });
        viewLink.appendChild(document.createTextNode('View project '));
        viewLink.appendChild(createEl('span', {
          className: 'arrow',
          text: '\u2192',
          attrs: { 'aria-hidden': 'true' }
        }));
        rowContent.appendChild(viewLink);

        row.appendChild(rowContent);
        list.appendChild(row);
      });

      if (list.childNodes.length > 0) {
        body.appendChild(list);
        var more = createEl('p', { className: 'section-more' });
        var moreLink = createEl('a', {
          text: 'All work and details \u2192',
          attrs: { href: '#work' }
        });
        moreLink.addEventListener('click', function (event) {
          if (carouselState && isCarouselMode()) {
            event.preventDefault();
            goToPanel('work', { focusHeading: false });
          }
        });
        more.appendChild(moreLink);
        body.appendChild(more);
        workWrap.appendChild(body);
        workSection.appendChild(workWrap);
        main.appendChild(workSection);
      }
    }

    var nowData = data && data.now;
    var nowItems = nowData && Array.isArray(nowData.items)
      ? nowData.items.filter(function (item) {
          return item && hasText(item.v);
        })
      : [];

    if (nowItems.length > 0) {
      var nowLabel = hasText(nowData.label) ? nowData.label.trim() : 'Right now';
      var nowSection = createEl('section', {
        className: 'section',
        attrs: { 'aria-labelledby': 'now-heading' }
      });
      var nowWrap = createEl('div', { className: 'wrap section-grid' });
      nowWrap.appendChild(createEl('h2', {
        className: 'section-label',
        text: nowLabel,
        attrs: { id: 'now-heading' }
      }));

      var nowBody = createEl('div', { className: 'section-body section-body--wide' });
      var nowGrid = createEl('dl', { className: 'now-grid' });

      nowItems.forEach(function (item) {
        var entry = createEl('div', { className: 'now-item' });
        if (hasText(item.k)) {
          entry.appendChild(createEl('dt', {
            className: 'now-key',
            text: item.k.trim()
          }));
        }
        entry.appendChild(createEl('dd', {
          className: 'now-value',
          text: item.v.trim()
        }));
        nowGrid.appendChild(entry);
      });

      nowBody.appendChild(nowGrid);
      nowWrap.appendChild(nowBody);
      nowSection.appendChild(nowWrap);
      main.appendChild(nowSection);
    }
  }

  function appendLabelledParagraph(container, label, value) {
    if (!hasText(value)) {
      return;
    }
    var p = createEl('p', { className: 'work-detail' });
    p.appendChild(createEl('span', {
      className: 'work-detail-label',
      text: label
    }));
    p.appendChild(document.createTextNode(value.trim()));
    container.appendChild(p);
  }

  function renderWork(main, data) {
    var projects = Array.isArray(data && data.projects) ? data.projects : [];
    var revealStep = 0;

    function addPanelReveal(el) {
      el.classList.add('panel-reveal');
      el.style.setProperty('--reveal-delay', String(revealStep * 80) + 'ms');
      revealStep += 1;
      return el;
    }

    var header = createEl('section', { className: 'page-header' });
    var headerWrap = createEl('div', { className: 'wrap' });
    var headerInner = createEl('div', { className: 'measure' });
    headerInner.appendChild(createEl('h1', {
      text: 'Work',
      attrs: { tabindex: '-1' }
    }));
    headerWrap.appendChild(headerInner);
    header.appendChild(headerWrap);
    main.appendChild(addPanelReveal(header));

    var projectIndex = 0;
    projects.forEach(function (project) {
      if (!project || !hasText(project.title)) {
        return;
      }
      projectIndex += 1;
      var numStr = (projectIndex < 10 ? '0' : '') + String(projectIndex);

      var validImages = Array.isArray(project.images)
        ? project.images.filter(function (img) { return img && hasText(img.src); })
        : [];
      var hasImages = validImages.length > 0;

      var sectionAttrs = {};
      if (hasText(project.id)) {
        sectionAttrs.id = project.id.trim();
      }

      var sideClass = projectIndex % 2 === 1
        ? 'work-project--media-left'
        : 'work-project--media-right';
      var projectEl = createEl('article', {
        className: 'section work-project ' + sideClass,
        attrs: sectionAttrs
      });
      var wrap = createEl('div', { className: 'wrap' });

      var head = createEl('header', { className: 'work-project-head' });
      var titleRow = createEl('h2', { className: 'work-project-title' });
      titleRow.appendChild(createEl('span', {
        className: 'project-num',
        text: numStr
      }));
      titleRow.appendChild(document.createTextNode(' ' + project.title.trim()));
      head.appendChild(titleRow);

      if (Array.isArray(project.stack)) {
        var stackItems = project.stack
          .filter(hasText)
          .map(function (s) { return s.trim(); });
        if (stackItems.length > 0) {
          head.appendChild(createEl('p', {
            className: 'project-stack',
            text: stackItems.join(' \u00b7 ')
          }));
        }
      }
      wrap.appendChild(head);

      var bodyGrid = createEl('div', {
        className: hasImages
          ? 'work-project-grid'
          : 'work-project-grid work-project-grid--text-only'
      });

      if (hasImages) {
        var mediaCol = createEl('div', { className: 'work-project-media' });
        validImages.forEach(function (img, imgIndex) {
          var frame = createWindowFrame(img);
          if (frame) {
            frame.classList.add(
              imgIndex === 0 ? 'work-frame-primary' : 'work-frame-secondary'
            );
            mediaCol.appendChild(frame);
          }
        });
        if (mediaCol.childNodes.length > 0) {
          bodyGrid.appendChild(mediaCol);
        }
      }

      var textCol = createEl('div', { className: 'work-project-text' });
      appendLabelledParagraph(textCol, 'Problem', project.problem);
      appendLabelledParagraph(textCol, 'What I built', project.built);
      appendLabelledParagraph(textCol, 'Result', project.result);

      var projectLinks = [];
      if (hasText(project.github)) {
        projectLinks.push({ label: 'Code', href: project.github.trim() });
      }
      if (hasText(project.demo)) {
        projectLinks.push({ label: 'Live demo', href: project.demo.trim() });
      }
      if (projectLinks.length > 0) {
        textCol.appendChild(createLinkList(projectLinks, 'inline-links mono-links work-links'));
      }

      if (textCol.childNodes.length > 0) {
        bodyGrid.appendChild(textCol);
      }

      wrap.appendChild(bodyGrid);
      projectEl.appendChild(wrap);
      main.appendChild(addPanelReveal(projectEl));
    });
  }

  function buildTimelineData(data) {
    var byYear = {};
    var y;
    for (y = 2021; y <= 2027; y += 1) {
      byYear[y] = [];
    }

    function addEntry(year, text) {
      if (year >= 2021 && year <= 2027 && hasText(text)) {
        byYear[year].push(text.trim());
      }
    }

    var timeline = Array.isArray(data && data.timeline) ? data.timeline : [];
    timeline.forEach(function (item) {
      if (!item || !hasText(item.title)) {
        return;
      }

      var title = item.title.trim();
      var startYear = Number(item.start);
      var hasEnd = item.end !== undefined && item.end !== null && item.end !== '';
      var endYear = hasEnd ? Number(item.end) : NaN;
      var note = hasText(item.note) ? item.note.trim() : '';

      if (!isNaN(startYear) && !isNaN(endYear) && endYear !== startYear) {
        addEntry(startYear, title + ', begins');
        var endSuffix = note.toLowerCase() === 'expected' ? 'expected' : 'completed';
        var endText = title + ', ' + endSuffix;
        if (note && note.toLowerCase() !== 'expected') {
          endText += ' (' + note + ')';
        }
        addEntry(endYear, endText);
      } else if (!isNaN(startYear)) {
        addEntry(startYear, note ? title + ' (' + note + ')' : title);
      }
    });

    return byYear;
  }

  function splitRecognitionEntry(text) {
    var parts = text.split(', ');
    if (parts.length >= 3) {
      return {
        title: parts.slice(0, parts.length - 2).join(', '),
        details: parts.slice(parts.length - 2).join(', ')
      };
    }
    if (parts.length === 2) {
      return { title: parts[0], details: parts[1] };
    }
    return { title: text, details: '' };
  }

  function renderAbout(main, data) {
    var aboutParagraphs = Array.isArray(data && data.about)
      ? data.about.filter(hasText).map(function (p) { return p.trim(); })
      : [];
    var skills = Array.isArray(data && data.skills) ? data.skills : [];
    var education = Array.isArray(data && data.education) ? data.education : [];
    var certifications = Array.isArray(data && data.certifications) ? data.certifications : [];
    var recognition = (data && data.recognition) || {};
    var sectionIndex = 0;
    var revealStep = 0;

    function addPanelReveal(el) {
      el.classList.add('panel-reveal');
      el.style.setProperty('--reveal-delay', String(revealStep * 80) + 'ms');
      revealStep += 1;
      return el;
    }

    function createAboutSection(labelledbyId, labelText, headingTag) {
      var isAlt = sectionIndex % 2 === 1;
      sectionIndex += 1;
      var section = createEl('section', {
        className: isAlt ? 'about-section about-section--alt' : 'about-section',
        attrs: { 'aria-labelledby': labelledbyId }
      });
      var wrap = createEl('div', { className: 'wrap section-grid' });
      wrap.appendChild(createEl(headingTag || 'h2', {
        className: 'section-label',
        text: labelText,
        attrs: { id: labelledbyId }
      }));
      var body = createEl('div', { className: 'section-body section-body--wide' });
      wrap.appendChild(body);
      section.appendChild(wrap);
      return { section: addPanelReveal(section), body: body };
    }

    var pageHeader = createEl('section', { className: 'page-header about-header' });
    var headerWrap = createEl('div', { className: 'wrap' });
    var headerInner = createEl('div', { className: 'measure' });
    headerInner.appendChild(createEl('h1', {
      text: 'About',
      attrs: { tabindex: '-1' }
    }));
    headerWrap.appendChild(headerInner);
    pageHeader.appendChild(headerWrap);
    main.appendChild(addPanelReveal(pageHeader));

    // 1. Intro / About
    if (aboutParagraphs.length > 0) {
      var aboutBand = createAboutSection('about-heading', 'About');
      aboutParagraphs.forEach(function (para, idx) {
        if (idx === 0) {
          aboutBand.body.appendChild(createEl('p', {
            className: 'about-lead',
            text: para
          }));
        } else {
          aboutBand.body.appendChild(createEl('p', {
            className: 'about-body-copy',
            text: para
          }));
        }
      });
      main.appendChild(aboutBand.section);
    } else {
      sectionIndex += 1;
    }

    // 2. Skills
    var validSkills = skills.filter(function (entry) {
      if (!entry) {
        return false;
      }
      var items = Array.isArray(entry.items) ? entry.items.filter(hasText) : [];
      return hasText(entry.group) && items.length > 0;
    });

    if (validSkills.length > 0) {
      var skillsBand = createAboutSection('skills-heading', 'Skills');
      var skillsStack = createEl('div', { className: 'skills-flow-list' });

      validSkills.forEach(function (entry) {
        var block = createEl('div', { className: 'skill-block' });
        block.appendChild(createEl('h3', {
          className: 'mono-eyebrow',
          text: entry.group.trim()
        }));
        var itemsText = entry.items
          .filter(hasText)
          .map(function (item) { return item.trim(); })
          .join(' / ');
        block.appendChild(createEl('p', {
          className: 'skill-flow',
          text: itemsText
        }));
        skillsStack.appendChild(block);
      });

      skillsBand.body.appendChild(skillsStack);
      main.appendChild(skillsBand.section);
    }

    // 3. Education
    var validEducation = education.filter(function (entry) {
      return entry && (
        hasText(entry.degree) ||
        hasText(entry.school) ||
        hasText(entry.years) ||
        hasText(entry.score)
      );
    });

    if (validEducation.length > 0) {
      var eduBand = createAboutSection('education-heading', 'Education');
      var eduGrid = createEl('div', { className: 'edu-grid' });

      validEducation.forEach(function (entry) {
        var block = createEl('article', { className: 'edu-block' });
        if (hasText(entry.years)) {
          block.appendChild(createEl('p', {
            className: 'edu-years',
            text: entry.years.trim()
          }));
        }
        if (hasText(entry.degree)) {
          block.appendChild(createEl('h3', {
            className: 'edu-degree',
            text: entry.degree.trim()
          }));
        }
        if (hasText(entry.school)) {
          block.appendChild(createEl('p', {
            className: 'edu-school',
            text: entry.school.trim()
          }));
        }
        if (hasText(entry.score)) {
          block.appendChild(createEl('p', {
            className: 'edu-score',
            text: entry.score.trim()
          }));
        }
        eduGrid.appendChild(block);
      });

      eduBand.body.appendChild(eduGrid);
      main.appendChild(eduBand.section);
    }

    // 4. Certifications
    var validCertGroups = certifications.filter(function (group) {
      if (!group || !Array.isArray(group.items)) {
        return false;
      }
      return group.items.some(function (item) {
        return item && hasText(item.name);
      });
    });

    if (validCertGroups.length > 0) {
      var certBand = createAboutSection('certifications-heading', 'Certifications');
      var certGrid = createEl('div', { className: 'cert-grid' });

      validCertGroups.forEach(function (group) {
        var col = createEl('div', { className: 'cert-col' });
        if (hasText(group.group)) {
          col.appendChild(createEl('h3', {
            className: 'mono-eyebrow',
            text: group.group.trim()
          }));
        }

        var list = createEl('ul', { className: 'unstyled-list cert-list' });
        group.items.forEach(function (cert) {
          if (!cert || !hasText(cert.name)) {
            return;
          }
          var li = createEl('li', { className: 'cert-entry' });
          li.appendChild(createEl('span', {
            className: 'cert-name',
            text: cert.name.trim()
          }));
          var certMeta = [cert.issuer, cert.year]
            .filter(hasText)
            .map(function (m) { return m.trim(); });
          if (certMeta.length > 0) {
            li.appendChild(createEl('span', {
              className: 'cert-meta',
              text: certMeta.join(', ')
            }));
          }
          list.appendChild(li);
        });

        if (list.childNodes.length > 0) {
          col.appendChild(list);
          certGrid.appendChild(col);
        }
      });

      certBand.body.appendChild(certGrid);
      main.appendChild(certBand.section);
    }

    // 5. Recognition
    var recognitionGroups = [
      { title: 'Awards', items: recognition.awards },
      { title: 'Leadership', items: recognition.leadership },
      { title: 'Conferences', items: recognition.conferences }
    ].filter(function (group) {
      return Array.isArray(group.items) && group.items.some(hasText);
    });

    if (recognitionGroups.length > 0) {
      var recBand = createAboutSection('recognition-heading', 'Recognition');
      var recStack = createEl('div', { className: 'rec-groups' });

      recognitionGroups.forEach(function (group) {
        var groupEl = createEl('div', { className: 'rec-group' });
        groupEl.appendChild(createEl('h3', {
          className: 'mono-eyebrow',
          text: group.title
        }));

        var recGrid = createEl('div', { className: 'rec-grid' });
        group.items.forEach(function (entry) {
          if (!hasText(entry)) {
            return;
          }
          var split = splitRecognitionEntry(entry.trim());
          var block = createEl('div', { className: 'rec-item' });
          block.appendChild(createEl('p', {
            className: 'rec-title',
            text: split.title
          }));
          if (hasText(split.details)) {
            block.appendChild(createEl('p', {
              className: 'rec-details',
              text: split.details
            }));
          }
          recGrid.appendChild(block);
        });

        groupEl.appendChild(recGrid);
        recStack.appendChild(groupEl);
      });

      recBand.body.appendChild(recStack);
      main.appendChild(recBand.section);
    }

    // 6. Timeline (2021–2027)
    var timelineByYear = buildTimelineData(data);
    var timelineYears = Object.keys(timelineByYear).map(Number).sort(function (a, b) {
      return a - b;
    });
    var hasTimelineEntries = timelineYears.some(function (yr) {
      return timelineByYear[yr].length > 0;
    });

    if (hasTimelineEntries) {
      var timelineBand = createAboutSection('timeline-heading', 'Timeline');
      var timelineList = createEl('ol', { className: 'timeline' });

      timelineYears.forEach(function (yr) {
        var entries = timelineByYear[yr];
        var isEmpty = entries.length === 0;
        var yearItem = createEl('li', {
          className: isEmpty ? 'timeline-year timeline-year--empty' : 'timeline-year'
        });

        yearItem.appendChild(createEl('span', {
          className: 'timeline-marker',
          attrs: { 'aria-hidden': 'true' }
        }));
        yearItem.appendChild(createEl('span', {
          className: 'timeline-year-label',
          text: String(yr)
        }));

        if (!isEmpty) {
          var entryList = createEl('ul', { className: 'timeline-entries' });
          entries.forEach(function (entryText) {
            entryList.appendChild(createEl('li', { text: entryText }));
          });
          yearItem.appendChild(entryList);
        }

        timelineList.appendChild(yearItem);
      });

      timelineBand.body.appendChild(timelineList);
      main.appendChild(timelineBand.section);
    }
  }

  function renderContact(main, data) {
    var site = (data && data.site) || {};
    var details = (data && data.contact_details) || {};
    var revealStep = 0;

    function addPanelReveal(el) {
      el.classList.add('panel-reveal');
      el.style.setProperty('--reveal-delay', String(revealStep * 80) + 'ms');
      revealStep += 1;
      return el;
    }

    var header = createEl('section', { className: 'page-header contact-header' });
    var headerWrap = createEl('div', { className: 'wrap' });
    var headerInner = createEl('div', { className: 'measure' });

    var h1 = createEl('h1', { attrs: { tabindex: '-1' } });
    h1.appendChild(document.createTextNode("Let's "));
    h1.appendChild(createEl('em', { text: 'talk' }));
    headerInner.appendChild(h1);

    if (hasText(data && data.contact)) {
      headerInner.appendChild(createEl('p', {
        className: 'contact-lead',
        text: data.contact.trim()
      }));
    }

    headerWrap.appendChild(headerInner);
    header.appendChild(headerWrap);
    main.appendChild(addPanelReveal(header));

    if (hasText(site.email)) {
      var email = site.email.trim();
      var emailSection = createEl('section', {
        className: 'section',
        attrs: { 'aria-labelledby': 'contact-email-heading' }
      });
      var emailWrap = createEl('div', { className: 'wrap section-grid' });
      emailWrap.appendChild(createEl('h2', {
        className: 'section-label',
        text: 'Email',
        attrs: { id: 'contact-email-heading' }
      }));

      var emailBody = createEl('div', { className: 'section-body section-body--wide' });
      var emailRow = createEl('div', { className: 'contact-email-row' });
      var emailLink = createEl('a', {
        className: 'contact-email-link',
        text: email,
        attrs: { href: 'mailto:' + email }
      });
      var copyBtn = createEl('button', {
        className: 'copy-email-btn',
        text: 'Copy email',
        attrs: { type: 'button' }
      });
      var copyStatus = createEl('span', {
        className: 'sr-only',
        attrs: { 'aria-live': 'polite' }
      });

      var copyResetTimer = null;

      function selectEmailFallback() {
        var selection = window.getSelection && window.getSelection();
        if (selection && document.createRange) {
          var range = document.createRange();
          range.selectNodeContents(emailLink);
          selection.removeAllRanges();
          selection.addRange(range);
        }
        try {
          return document.execCommand && document.execCommand('copy');
        } catch (e) {
          return false;
        }
      }

      function markCopied(copiedText) {
        copyBtn.textContent = 'Copied';
        copyStatus.textContent = copiedText;
        if (copyResetTimer) {
          window.clearTimeout(copyResetTimer);
        }
        copyResetTimer = window.setTimeout(function () {
          copyBtn.textContent = 'Copy email';
          copyStatus.textContent = '';
        }, 2000);
      }

      copyBtn.addEventListener('click', function () {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(email)
            .then(function () {
              markCopied('Email address copied to clipboard');
            })
            .catch(function () {
              var ok = selectEmailFallback();
              if (ok) {
                markCopied('Email address copied to clipboard');
              } else {
                copyStatus.textContent = 'Email address selected';
              }
            });
        } else {
          var ok = selectEmailFallback();
          if (ok) {
            markCopied('Email address copied to clipboard');
          } else {
            copyStatus.textContent = 'Email address selected';
          }
        }
      });

      emailRow.appendChild(emailLink);
      emailRow.appendChild(copyBtn);
      emailRow.appendChild(copyStatus);
      emailBody.appendChild(emailRow);
      emailWrap.appendChild(emailBody);
      emailSection.appendChild(emailWrap);
      main.appendChild(addPanelReveal(emailSection));
    }

    var validProfiles = Array.isArray(site.profiles)
      ? site.profiles.filter(function (profile) {
          return profile && hasText(profile.label) && hasText(profile.url);
        })
      : [];

    if (validProfiles.length > 0) {
      var onlineSection = createEl('section', {
        className: 'section',
        attrs: { 'aria-labelledby': 'contact-online-heading' }
      });
      var onlineWrap = createEl('div', { className: 'wrap section-grid' });
      onlineWrap.appendChild(createEl('h2', {
        className: 'section-label',
        text: 'Find me online',
        attrs: { id: 'contact-online-heading' }
      }));

      var onlineBody = createEl('div', { className: 'section-body section-body--wide' });
      var profileList = createEl('ul', { className: 'profile-rows' });

      validProfiles.forEach(function (profile) {
        var labelText = profile.label.trim();
        var handleText = hasText(profile.handle) ? profile.handle.trim() : '';
        var ariaLabel = handleText
          ? labelText + ', ' + handleText + ', opens in a new tab'
          : labelText + ', opens in a new tab';

        var li = createEl('li');
        var rowLink = createEl('a', {
          className: 'profile-row',
          attrs: {
            href: profile.url.trim(),
            target: '_blank',
            rel: 'noopener',
            'aria-label': ariaLabel
          }
        });

        rowLink.appendChild(createEl('span', {
          className: 'profile-row-label',
          text: labelText
        }));

        var meta = createEl('span', { className: 'profile-row-meta' });
        if (handleText) {
          meta.appendChild(createEl('span', {
            className: 'profile-row-handle',
            text: handleText
          }));
        }
        meta.appendChild(createEl('span', {
          className: 'profile-row-arrow',
          text: '\u2197',
          attrs: { 'aria-hidden': 'true' }
        }));

        rowLink.appendChild(meta);
        li.appendChild(rowLink);
        profileList.appendChild(li);
      });

      onlineBody.appendChild(profileList);
      onlineWrap.appendChild(onlineBody);
      onlineSection.appendChild(onlineWrap);
      main.appendChild(addPanelReveal(onlineSection));
    }

    var locationText = hasText(details.location)
      ? details.location.trim()
      : (hasText(site.location) ? site.location.trim() : '');

    if (locationText) {
      var locSection = createEl('section', {
        className: 'section',
        attrs: { 'aria-labelledby': 'contact-location-heading' }
      });
      var locWrap = createEl('div', { className: 'wrap section-grid' });
      locWrap.appendChild(createEl('h2', {
        className: 'section-label',
        text: 'Location',
        attrs: { id: 'contact-location-heading' }
      }));
      var locBody = createEl('div', { className: 'section-body' });
      locBody.appendChild(createEl('p', {
        className: 'contact-location',
        text: locationText
      }));
      locWrap.appendChild(locBody);
      locSection.appendChild(locWrap);
      main.appendChild(addPanelReveal(locSection));
    }
  }

  function render404(main) {
    var section = createEl('section', { className: 'page-header' });
    var wrap = createEl('div', { className: 'wrap' });
    var inner = createEl('div', { className: 'measure' });

    inner.appendChild(createEl('h1', { text: 'Page not found' }));
    inner.appendChild(createEl('p', {
      className: 'not-found-text',
      text: 'The requested page does not exist or may have moved.'
    }));
    var back = createEl('p', { className: 'section-more' });
    back.appendChild(createEl('a', {
      text: 'Return home \u2192',
      attrs: { href: 'index.html' }
    }));
    inner.appendChild(back);

    wrap.appendChild(inner);
    section.appendChild(wrap);
    main.appendChild(section);
  }

  function resolveHashTarget(rawHash) {
    var hash = (rawHash || '').replace(/^#/, '').trim();
    if (!hash) {
      return { panelId: 'home', innerId: null };
    }
    var decoded = hash;
    try {
      decoded = decodeURIComponent(hash);
    } catch (e) {
      decoded = hash;
    }
    if (
      decoded === 'home' ||
      decoded === 'work' ||
      decoded === 'about' ||
      decoded === 'contact'
    ) {
      return { panelId: decoded, innerId: null };
    }
    var el = document.getElementById(decoded);
    if (el) {
      var ownerPanel = el.closest('.panel');
      if (ownerPanel && ownerPanel.id) {
        return { panelId: ownerPanel.id, innerId: decoded };
      }
    }
    return { panelId: 'home', innerId: null };
  }

  function updatePanelInert() {
    if (!carouselState) {
      return;
    }
    var desktop = isCarouselMode();
    carouselState.panels.forEach(function (panel, idx) {
      panel.inert = desktop ? idx !== carouselState.activeIndex : false;
    });
  }

  function updateProgressBar() {
    if (!carouselState || !carouselState.progressBar || !carouselState.stage) {
      return;
    }
    var stage = carouselState.stage;
    var maxScroll = stage.scrollWidth - stage.clientWidth;
    var ratio = maxScroll > 0 ? stage.scrollLeft / maxScroll : 0;
    ratio = Math.max(0, Math.min(1, ratio));
    var progress = (1 + (PANEL_DEFS.length - 1) * ratio) / PANEL_DEFS.length;
    carouselState.progressBar.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
  }

  function syncCarouselUI(index, options) {
    if (!carouselState || index < 0 || index >= carouselState.panels.length) {
      return;
    }
    var opts = options || {};
    var panelDef = PANEL_DEFS[index];
    var changedPanel = index !== carouselState.activeIndex;
    carouselState.activeIndex = index;

    carouselState.panels.forEach(function (panel, idx) {
      panel.classList.toggle('is-active', idx === index);
      if (idx === index) {
        panel.classList.add('is-revealed');
      }
    });
    updatePanelInert();

    if (changedPanel && !opts.initial && !carouselState.hasChangedPanel) {
      carouselState.hasChangedPanel = true;
      if (carouselState.hint) {
        carouselState.hint.hidden = true;
      }
    }

    var navLinks = document.querySelectorAll('.site-nav a[data-nav-target]');
    navLinks.forEach(function (link) {
      if (link.getAttribute('data-nav-target') === panelDef.id) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    setDocumentTitle(carouselState.data, panelDef.id);

    if (carouselState.counter) {
      carouselState.counter.textContent =
        '0' + (index + 1) + ' / 0' + PANEL_DEFS.length + ' \u2014 ' + panelDef.label;
    }

    if (carouselState.prevBtn) {
      if (index === 0) {
        carouselState.prevBtn.hidden = true;
      } else {
        var prevLabel = PANEL_DEFS[index - 1].label;
        carouselState.prevBtn.hidden = false;
        carouselState.prevBtn.textContent = '\u2190 ' + prevLabel;
        carouselState.prevBtn.setAttribute('aria-label', 'Previous panel: ' + prevLabel);
      }
    }

    if (carouselState.nextBtn) {
      if (index === PANEL_DEFS.length - 1) {
        carouselState.nextBtn.hidden = true;
      } else {
        var nextLabel = PANEL_DEFS[index + 1].label;
        carouselState.nextBtn.hidden = false;
        carouselState.nextBtn.textContent = nextLabel + ' \u2192';
        carouselState.nextBtn.setAttribute('aria-label', 'Next panel: ' + nextLabel);
      }
    }

    if (opts.announce && carouselState.live) {
      carouselState.live.textContent =
        panelDef.label + ', panel ' + (index + 1) + ' of ' + PANEL_DEFS.length;
    }

    if (opts.updateHistory && window.location.hash !== '#' + panelDef.id) {
      try {
        history.replaceState(null, '', '#' + panelDef.id);
      } catch (e) {
        // Ignore history errors in restricted contexts
      }
    }
  }

  function goToPanel(panelId, options) {
    if (!carouselState) {
      return;
    }
    var opts = options || {};
    var targetIndex = PANEL_DEFS.findIndex(function (p) { return p.id === panelId; });
    if (targetIndex === -1) {
      targetIndex = 0;
    }
    var panel = carouselState.panels[targetIndex];
    var stage = carouselState.stage;

    if (isCarouselMode()) {
      var instant = Boolean(opts.instant) || prefersReducedMotion();
      if (carouselState.pendingTimer) {
        window.clearTimeout(carouselState.pendingTimer);
        carouselState.pendingTimer = null;
      }

      if (!instant && targetIndex !== carouselState.activeIndex) {
        carouselState.pendingTargetId = panel.id;
        carouselState.pendingTimer = window.setTimeout(function () {
          if (carouselState) {
            carouselState.pendingTargetId = null;
          }
        }, 700);
      } else {
        carouselState.pendingTargetId = null;
      }

      if (!instant) {
        panel.scrollIntoView({
          inline: 'center',
          block: 'nearest',
          behavior: 'smooth'
        });
      } else {
        var targetLeft = panel.offsetLeft - (stage.clientWidth - panel.offsetWidth) / 2;
        stage.scrollTo({
          left: Math.max(0, targetLeft),
          behavior: 'auto'
        });
      }
    } else {
      var mobileTarget = opts.innerId ? document.getElementById(opts.innerId) : panel;
      if (mobileTarget) {
        mobileTarget.scrollIntoView({ behavior: getScrollBehavior(), block: 'start' });
      }
    }

    syncCarouselUI(targetIndex, {
      announce: opts.announce !== false,
      updateHistory: opts.updateHistory !== false,
      initial: Boolean(opts.initial)
    });

    if (opts.innerId && isCarouselMode()) {
      var innerEl = document.getElementById(opts.innerId);
      if (innerEl && panel.contains(innerEl)) {
        var panelRect = panel.getBoundingClientRect();
        var innerRect = innerEl.getBoundingClientRect();
        var targetTop = panel.scrollTop + (innerRect.top - panelRect.top) - 24;
        panel.scrollTo({
          top: Math.max(0, targetTop),
          behavior: getScrollBehavior()
        });
      }
    }

    if (opts.focusHeading) {
      var heading = panel.querySelector('h1');
      if (heading) {
        heading.focus({ preventScroll: true });
      }
    }
  }

  function setupCarousel(main, data) {
    var stage = document.getElementById('stage');
    if (!stage) {
      stage = createEl('div', {
        className: 'stage',
        attrs: {
          id: 'stage',
          role: 'region',
          'aria-label': 'Portfolio sections'
        }
      });
    }

    var panels = PANEL_DEFS.map(function (def) {
      var panel = document.getElementById(def.id);
      if (!panel || panel.parentNode !== stage) {
        panel = createEl('section', {
          className: 'panel',
          attrs: {
            id: def.id,
            'aria-label': def.label,
            tabindex: '-1'
          }
        });
        stage.appendChild(panel);
      } else {
        panel.className = 'panel';
        panel.setAttribute('aria-label', def.label);
        panel.setAttribute('tabindex', '-1');
        panel.replaceChildren();
      }

      if (def.id === 'home') {
        renderHome(panel, data);
      } else if (def.id === 'work') {
        renderWork(panel, data);
      } else if (def.id === 'about') {
        renderAbout(panel, data);
      } else {
        renderContact(panel, data);
      }

      return panel;
    });

    var prevBtn = createEl('button', {
      className: 'carousel-edge carousel-edge--prev',
      attrs: { type: 'button', id: 'carousel-prev' }
    });
    var nextBtn = createEl('button', {
      className: 'carousel-edge carousel-edge--next',
      attrs: { type: 'button', id: 'carousel-next' }
    });
    var status = createEl('div', {
      className: 'carousel-status',
      attrs: { 'aria-hidden': 'true' }
    });
    var counter = createEl('div', {
      className: 'carousel-counter',
      attrs: { id: 'carousel-counter' }
    });
    var hint = createEl('div', {
      className: 'carousel-hint',
      text: 'Swipe or use \u2190 \u2192 keys',
      attrs: { id: 'carousel-hint' }
    });
    status.appendChild(counter);
    status.appendChild(hint);

    var progressTrack = createEl('div', {
      className: 'carousel-progress',
      attrs: { 'aria-hidden': 'true' }
    });
    var progressBar = createEl('div', {
      className: 'carousel-progress-bar',
      attrs: { id: 'carousel-progress-bar' }
    });
    progressTrack.appendChild(progressBar);

    var live = createEl('p', {
      className: 'sr-only',
      attrs: { id: 'carousel-live', 'aria-live': 'polite' }
    });

    main.replaceChildren(stage, prevBtn, nextBtn, status, progressTrack, live);

    carouselState = {
      data: data,
      stage: stage,
      panels: panels,
      prevBtn: prevBtn,
      nextBtn: nextBtn,
      counter: counter,
      hint: hint,
      progressBar: progressBar,
      live: live,
      activeIndex: 0,
      hasChangedPanel: false,
      pendingTargetId: null,
      pendingTimer: null,
      observer: null
    };

    var scrollRaf = null;
    stage.addEventListener('scroll', function () {
      if (scrollRaf !== null) {
        return;
      }
      scrollRaf = window.requestAnimationFrame(function () {
        scrollRaf = null;
        updateProgressBar();
      });
    }, { passive: true });

    window.addEventListener('resize', updateProgressBar, { passive: true });

    prevBtn.addEventListener('click', function () {
      if (carouselState && carouselState.activeIndex > 0) {
        goToPanel(PANEL_DEFS[carouselState.activeIndex - 1].id, { focusHeading: false });
      }
    });

    nextBtn.addEventListener('click', function () {
      if (carouselState && carouselState.activeIndex < PANEL_DEFS.length - 1) {
        goToPanel(PANEL_DEFS[carouselState.activeIndex + 1].id, { focusHeading: false });
      }
    });

    function setupObserver() {
      if (!carouselState) {
        return;
      }
      if (carouselState.observer) {
        carouselState.observer.disconnect();
        carouselState.observer = null;
      }
      if (!isCarouselMode() || typeof IntersectionObserver !== 'function') {
        updatePanelInert();
        return;
      }

      var observer = new IntersectionObserver(function (entries) {
        if (!carouselState || !isCarouselMode()) {
          return;
        }
        entries.forEach(function (entry) {
          if (!entry.isIntersecting || entry.intersectionRatio < 0.6) {
            return;
          }
          var id = entry.target.id;
          if (carouselState.pendingTargetId) {
            if (id !== carouselState.pendingTargetId) {
              return;
            }
            carouselState.pendingTargetId = null;
            if (carouselState.pendingTimer) {
              window.clearTimeout(carouselState.pendingTimer);
              carouselState.pendingTimer = null;
            }
          }
          var idx = PANEL_DEFS.findIndex(function (p) { return p.id === id; });
          if (idx !== -1 && idx !== carouselState.activeIndex) {
            syncCarouselUI(idx, { announce: true, updateHistory: true });
          }
        });
      }, {
        root: stage,
        threshold: 0.6
      });

      panels.forEach(function (panel) {
        observer.observe(panel);
      });
      carouselState.observer = observer;
      updatePanelInert();
    }

    setupObserver();

    var desktopQuery = window.matchMedia && window.matchMedia('(min-width: 47.5rem)');
    if (desktopQuery && typeof desktopQuery.addEventListener === 'function') {
      desktopQuery.addEventListener('change', function () {
        setupObserver();
        if (isCarouselMode() && carouselState) {
          var activePanel = carouselState.panels[carouselState.activeIndex];
          var targetLeft = activePanel.offsetLeft - (stage.clientWidth - activePanel.offsetWidth) / 2;
          stage.scrollTo({ left: Math.max(0, targetLeft), behavior: 'auto' });
        }
      });
    }

    document.addEventListener('keydown', function (event) {
      if (!carouselState || !isCarouselMode()) {
        return;
      }
      if (event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }
      var active = document.activeElement;
      if (active) {
        var tag = active.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || active.isContentEditable) {
          return;
        }
        if (
          tag !== 'A' &&
          tag !== 'BUTTON' &&
          tag !== 'BODY' &&
          !active.classList.contains('panel') &&
          !/^H[1-6]$/.test(tag) &&
          active.closest &&
          active.closest('p, li, dd, dt, blockquote, pre, code')
        ) {
          return;
        }
      }
      var selection = window.getSelection && window.getSelection();
      if (selection && selection.toString().length > 0) {
        return;
      }

      if (event.key === 'ArrowRight') {
        if (carouselState.activeIndex < PANEL_DEFS.length - 1) {
          event.preventDefault();
          goToPanel(PANEL_DEFS[carouselState.activeIndex + 1].id, { focusHeading: true });
        }
      } else if (event.key === 'ArrowLeft') {
        if (carouselState.activeIndex > 0) {
          event.preventDefault();
          goToPanel(PANEL_DEFS[carouselState.activeIndex - 1].id, { focusHeading: true });
        }
      } else if (event.key === 'Home') {
        event.preventDefault();
        goToPanel(PANEL_DEFS[0].id, { focusHeading: true });
      } else if (event.key === 'End') {
        event.preventDefault();
        goToPanel(PANEL_DEFS[PANEL_DEFS.length - 1].id, { focusHeading: true });
      }
    });

    var initial = resolveHashTarget(window.location.hash);
    var hasInitialHash = Boolean(window.location.hash);
    goToPanel(initial.panelId, {
      instant: true,
      initial: true,
      announce: false,
      updateHistory: hasInitialHash,
      innerId: initial.innerId,
      focusHeading: false
    });
    updateProgressBar();

    window.addEventListener('hashchange', function () {
      var resolved = resolveHashTarget(window.location.hash);
      goToPanel(resolved.panelId, {
        instant: false,
        announce: true,
        updateHistory: false,
        innerId: resolved.innerId,
        focusHeading: false
      });
    });
  }

  function renderFallback(currentPage) {
    var main = document.getElementById('main');
    if (!main) {
      return;
    }
    main.replaceChildren();
    if (currentPage === '404') {
      render404(main);
      return;
    }
    var wrap = createEl('div', { className: 'wrap noscript-notice' });
    var message = createEl('p', {
      text: 'Unable to load site content right now. Please make sure the site is served over HTTP and that content.json is available.',
      attrs: { role: 'alert' }
    });
    wrap.appendChild(message);
    main.replaceChildren(wrap);
  }

  var contentPromise = fetch('content.json', { cache: 'no-store' }).then(function (response) {
    if (!response.ok) {
      throw new Error('HTTP ' + response.status);
    }
    return response.json();
  });

  function warnEmptyProfiles(data) {
    var profiles = data && data.site && data.site.profiles;
    if (!Array.isArray(profiles)) {
      return;
    }
    profiles.forEach(function (profile) {
      if (profile && !hasText(profile.url)) {
        var label = hasText(profile.label) ? profile.label.trim() : 'Unnamed profile';
        console.warn('Profile "' + label + '" has an empty url.');
      }
    });
  }

  function init() {
    var currentPage = getCurrentPage();

    contentPromise
      .then(function (data) {
        warnEmptyProfiles(data);
        if (currentPage === '404') {
          setDocumentTitle(data, '404');
          renderHeader(data, '404', true);
          var main404 = document.getElementById('main');
          if (main404) {
            main404.replaceChildren();
            render404(main404);
          }
          return;
        }

        var initial = resolveHashTarget(window.location.hash);
        renderHeader(data, initial.panelId, false);
        var main = document.getElementById('main');
        if (main) {
          setupCarousel(main, data);
        }
      })
      .catch(function () {
        renderFallback(currentPage);
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

