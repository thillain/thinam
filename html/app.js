// Thinam Personal, Enterprise & Social Intelligence JavaScript

document.addEventListener('DOMContentLoaded', () => {

  // Update current date string
  const currentDateStr = document.getElementById('currentDateStr');
  if (currentDateStr) {
    const options = { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' };
    currentDateStr.textContent = new Date().toLocaleDateString('en-US', options);
  }

  // --- Workspace Mode Selector (Personal vs Team vs Public) ---
  const modeSelect = document.getElementById('modeSelect');
  const pageTitle = document.getElementById('pageTitle');
  const modeBannerCard = document.getElementById('modeBannerCard');
  const feedSectionTitle = document.getElementById('feedSectionTitle');

  if (modeSelect) {
    modeSelect.addEventListener('change', (e) => {
      const mode = e.target.value;

      if (mode === 'team') {
        pageTitle.textContent = '🏢 Enterprise Team Feed';
        feedSectionTitle.textContent = "Today's Team Updates";
        modeBannerCard.innerHTML = `
          <div class="banner-badge">🏢 Enterprise Digest</div>
          <h4>Team Work Log Aggregator</h4>
          <p>18 updates logged across 4 engineering leads this week. 0 major blockers reported.</p>
        `;
      } else if (mode === 'public') {
        pageTitle.textContent = '🌐 Public Network (X / LinkedIn)';
        feedSectionTitle.textContent = "Public Build-in-Public Stream";
        modeBannerCard.innerHTML = `
          <div class="banner-badge">🌐 Social Proof of Work</div>
          <h4>LinkedIn & X Portfolio Engine</h4>
          <p>Your monthly accomplishment digest is ready! 14 verified milestones logged in April.</p>
        `;
      } else {
        pageTitle.textContent = '👤 Personal Feed';
        feedSectionTitle.textContent = "Today's entries";
        modeBannerCard.innerHTML = `
          <div class="banner-badge">🧠 Daily Intelligence</div>
          <h4>Personal Reflection Engine</h4>
          <p>You've logged 3 updates today with a positive emotional tone & steady productivity.</p>
        `;
      }
    });
  }

  // --- Public vs Private Visibility Toggle ---
  const visPrivate = document.getElementById('visPrivate');
  const visPublic = document.getElementById('visPublic');
  let currentVisibility = 'private';

  if (visPrivate && visPublic) {
    visPrivate.addEventListener('click', () => {
      visPrivate.classList.add('active');
      visPublic.classList.remove('active');
      currentVisibility = 'private';
    });

    visPublic.addEventListener('click', () => {
      visPublic.classList.add('active');
      visPrivate.classList.remove('active');
      currentVisibility = 'public';
    });
  }

  // --- Keyboard Shortcut ⌘K / Ctrl+K Focus ---
  const captureText = document.getElementById('captureText');
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      if (captureText) {
        captureText.focus();
      }
    }
  });

  // --- Voice Trigger Simulation ---
  const voiceTrigger = document.getElementById('voiceTrigger');
  const voiceIndicator = document.getElementById('voiceIndicator');
  let isRecording = false;

  if (voiceTrigger) {
    voiceTrigger.addEventListener('click', () => {
      isRecording = !isRecording;
      if (isRecording) {
        voiceIndicator.style.display = 'flex';
        voiceTrigger.style.background = '#FEE2E2';
        voiceTrigger.style.color = '#DC2626';
      } else {
        voiceIndicator.style.display = 'none';
        voiceTrigger.style.background = 'none';
        voiceTrigger.style.color = 'inherit';
        if (!captureText.value) {
          captureText.value = "Recorded voice standup: Finished Next.js 15 migration and took a 20 minute walk outside!";
        }
      }
    });
  }

  // --- Image & File Attachments ---
  const imageUploader = document.getElementById('imageUploader');
  const fileUploader = document.getElementById('fileUploader');
  const attachmentBar = document.getElementById('attachmentBar');
  const attachedFileName = document.getElementById('attachedFileName');
  const removeAttachedBtn = document.getElementById('removeAttachedBtn');
  let attachedFile = null;

  if (imageUploader) {
    imageUploader.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        if (file.type.startsWith('video/')) {
          alert('🚫 Video format is not supported to keep capture fast & intimate!');
          return;
        }
        attachedFile = { name: file.name, type: 'image' };
        attachedFileName.textContent = `🖼️ Image: ${file.name} (OCR Ready)`;
        attachmentBar.style.display = 'block';
      }
    });
  }

  if (fileUploader) {
    fileUploader.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        attachedFile = { name: file.name, type: 'file' };
        attachedFileName.textContent = `📁 Document: ${file.name}`;
        attachmentBar.style.display = 'block';
      }
    });
  }

  if (removeAttachedBtn) {
    removeAttachedBtn.addEventListener('click', () => {
      attachedFile = null;
      attachmentBar.style.display = 'none';
    });
  }

  // --- Automatic AI Categorizer Function ---
  function autoCategorizeInput(text, file) {
    const lower = (text + ' ' + (file ? file.name : '')).toLowerCase();

    if (lower.includes('walk') || lower.includes('run') || lower.includes('health') || lower.includes('workout') || lower.includes('sleep') || lower.includes('gym')) {
      return 'health';
    }
    if (lower.includes('$') || lower.includes('dollar') || lower.includes('receipt') || lower.includes('bought') || lower.includes('expense') || lower.includes('cost') || lower.includes('budget') || lower.includes('grocery')) {
      return 'financial';
    }
    if (lower.includes('feel') || lower.includes('happy') || lower.includes('mood') || lower.includes('sad') || lower.includes('excited') || lower.includes('anxious') || lower.includes('calm')) {
      return 'emotion';
    }
    return 'personal';
  }

  // --- Add Entry Button ---
  const addLogBtn = document.getElementById('addLogBtn');
  const entriesFeed = document.getElementById('entriesFeed');

  if (addLogBtn) {
    addLogBtn.addEventListener('click', () => {
      const content = captureText.value.trim() || (attachedFile ? `Captured ${attachedFile.type}: ${attachedFile.name}` : "Quick log captured.");
      
      const finalCategory = autoCategorizeInput(content, attachedFile);

      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase();

      const tagMap = {
        personal: { label: 'PERSONAL / TECH', dot: 'dot-green', tag1: 'Engineering', tag2: 'BuildInPublic' },
        emotion: { label: 'EMOTION & MOOD', dot: 'dot-blue', tag1: 'Mindset', tag2: 'Product' },
        health: { label: 'HEALTH & WELLNESS', dot: 'dot-red', tag1: 'Health', tag2: 'Vitality' },
        financial: { label: 'FINANCE / EXPENSE', dot: 'dot-orange', tag1: 'Expenses', tag2: 'Approved' }
      };

      const meta = tagMap[finalCategory] || tagMap.personal;
      const visTag = currentVisibility === 'public' ? '<span class="vis-indicator public">🌐 Public</span>' : '<span class="vis-indicator private">🔒 Private</span>';

      const card = document.createElement('article');
      card.className = 'entry-card';
      card.setAttribute('data-category', finalCategory);

      card.innerHTML = `
        <div class="entry-header">
          <span class="dot ${meta.dot}"></span>
          <span class="entry-category-label">${meta.label}</span>
          ${visTag}
          <div class="entry-actions">
            <button class="action-icon" title="Bookmark">🔖</button>
            <button class="action-icon" title="Share on X/LinkedIn">🔗 Share</button>
          </div>
        </div>
        <p class="entry-text">${escapeHtml(content)}</p>
        <div class="entry-tags">
          <span class="entry-tag">${meta.tag1}</span>
          <span class="entry-tag">${meta.tag2}</span>
          <span class="entry-time">${timeStr}</span>
        </div>
      `;

      entriesFeed.insertBefore(card, entriesFeed.firstChild);

      // Reset
      captureText.value = '';
      attachedFile = null;
      attachmentBar.style.display = 'none';
      if (isRecording) {
        isRecording = false;
        voiceIndicator.style.display = 'none';
        voiceTrigger.style.background = 'none';
        voiceTrigger.style.color = 'inherit';
      }

      addLogBtn.textContent = 'Captured! ✨';
      setTimeout(() => { addLogBtn.textContent = 'Add'; }, 1500);
    });
  }

  // --- Sidebar Category Filtering ---
  const filterLinks = document.querySelectorAll('.filter-category');
  filterLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      filterLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');

      const cat = link.getAttribute('data-category');
      const cards = document.querySelectorAll('.entry-card');

      cards.forEach(card => {
        const cardCat = card.getAttribute('data-category');
        if (cat === 'all' || cardCat === cat) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, m => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
    })[m]);
  }

});
