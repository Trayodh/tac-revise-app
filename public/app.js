// Tac-Revise Application Logic

// Dependencies: data.js (which contains NOTES_DATABASE, window.CURRENT_AFFAIRS_DB, etc.)

// Comprehensive lookup for EXPANDED_NOTES_DATA and AI_GENERATED_NOTES
function lookupExpandedNotes(topicId, chapterId) {
  const exp = typeof window !== 'undefined' ? window.EXPANDED_NOTES_DATA : (typeof EXPANDED_NOTES_DATA !== 'undefined' ? EXPANDED_NOTES_DATA : null);
  const chId = chapterId || (typeof selectedChapterId !== 'undefined' ? selectedChapterId : null);
  
  if (exp) {
    // 1. Direct topic ID match
    if (topicId && exp[topicId]) return exp[topicId];
    // 2. Direct chapter ID match
    if (chId && exp[chId]) return exp[chId];

    // 3. Normalized slug matching
    const normTopic = topicId ? topicId.toLowerCase().replace(/[^a-z0-9]/g, '') : '';
    const normCh = chId ? chId.toLowerCase().replace(/[^a-z0-9]/g, '') : '';
    for (const key of Object.keys(exp)) {
      const normKey = key.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (normTopic && (normKey === normTopic || normKey.includes(normTopic) || normTopic.includes(normKey))) {
        return exp[key];
      }
      if (normCh && (normKey === normCh || normKey.includes(normCh) || normCh.includes(normKey))) {
        return exp[key];
      }
    }

    // 4. Elite topic matching
    if (topicId && topicId.startsWith('elite_')) {
      const parts = topicId.replace(/\.md$/i, '').split('_');
      const topicName = parts.slice(2).join('_').toLowerCase();
      if (topicName) {
        for (const key of Object.keys(exp)) {
          const keyParts = key.split('_');
          const keyName = keyParts.slice(1).join('_').toLowerCase();
          if (keyName === topicName) return exp[key];
        }
      }
    }
  }

  // 5. Fallback: Search in AI_GENERATED_NOTES array directly
  const aiNotes = typeof window !== 'undefined' ? window.AI_GENERATED_NOTES : (typeof AI_GENERATED_NOTES !== 'undefined' ? AI_GENERATED_NOTES : null);
  if (Array.isArray(aiNotes)) {
    const item = aiNotes.find(n => n.id === topicId || (chId && n.id === chId));
    if (item && item.notes) return item.notes;
    
    // Fuzzy search by title or slug
    if (topicId || chId) {
      const target = (chId || topicId).toLowerCase().replace(/[^a-z0-9]/g, '');
      const matched = aiNotes.find(n => {
        const nId = (n.id || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const nTitle = (n.title || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        return nId === target || nId.includes(target) || target.includes(nId) || nTitle.includes(target);
      });
      if (matched && matched.notes) return matched.notes;
    }
  }

  return null;
}

// Configure Marked.js to parse Mermaid code blocks into div.mermaid so mermaid.init() can find them.
if (typeof marked !== 'undefined') {
  const renderer = {
    code(code, infostring, escaped) {
      if (infostring === 'mermaid') {
        return '<div class="mermaid">' + code + '</div>';
      }
      return false; // use default renderer for other code blocks
    }
  };
  marked.use({ renderer });
}

// ==========================================

// 0. STANDALONE AI INTERCEPTOR (For Android/Capacitor App Support)

// ==========================================

// This intercepts fetch calls to the node backend (/api/gemini) and routes them directly 

// to Cerebras API so the app can function completely offline as a standalone mobile app!

const originalFetch = window.fetch;

window.fetch = async function() {

    const url = typeof arguments[0] === 'string' ? arguments[0] : (arguments[0] instanceof Request ? arguments[0].url : '');

    

    // Web Bypass: Let the Render/Node backend handle API routing securely 

    // since static JS deployments do not inject server environment variables.

    // The interceptor fallback is ONLY for Android/Capacitor standalone mode.

    const isCapacitor = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform();

    if (!isCapacitor && url.includes('/api/gemini')) {
        const currentOrigin = (window.location && window.location.origin) || '';
        const backendEndpoints = ['/api/gemini'];
        if (!currentOrigin.includes('tac-revise-app.onrender.com')) {
            backendEndpoints.push('https://tac-revise-app.onrender.com/api/gemini');
        }

        for (let bIdx = 0; bIdx < backendEndpoints.length; bIdx++) {
            const endpointUrl = backendEndpoints[bIdx];
            try {
                const fetchArgs = bIdx === 0 ? arguments : [endpointUrl, arguments[1]];
                const backendRes = await originalFetch.apply(this, fetchArgs);
                if (backendRes.ok) {
                    try {
                        const cloned = backendRes.clone();
                        const errBody = await cloned.json();
                        const parts = errBody?.candidates?.[0]?.content?.parts || [];
                        const candidateText = parts.filter(p => !p.thought).map(p => p.text || '').join('') || errBody?.text || '';
                        if (candidateText.trim().length > 0 && !candidateText.includes('AI Quota Exhausted') && !candidateText.includes('_AI uplink failed')) {
                            return backendRes;
                        }
                        console.warn('[AI Fetch] Endpoint ' + endpointUrl + ' returned empty/quota response, trying next backend...');
                    } catch (_) {
                        return backendRes;
                    }
                } else {
                    console.warn('[AI Fetch] Endpoint ' + endpointUrl + ' returned status ' + backendRes.status + ', trying next backend...');
                }
            } catch (netErr) {
                console.warn('[AI Fetch] Endpoint ' + endpointUrl + ' unreachable, trying next backend:', netErr);
            }
        }
    }

    

    if (!isCapacitor && url.startsWith('/api/') && !url.includes('/api/gemini')) {
        const currentOrigin = (window.location && window.location.origin) || '';
        const apiPath = url;
        const apiEndpoints = [apiPath];
        if (!currentOrigin.includes('tac-revise-app.onrender.com')) {
            apiEndpoints.push('https://tac-revise-app.onrender.com' + apiPath);
        }
        for (let aIdx = 0; aIdx < apiEndpoints.length; aIdx++) {
            try {
                const fetchArgs = aIdx === 0 ? arguments : [apiEndpoints[aIdx], arguments[1]];
                const apiRes = await originalFetch.apply(this, fetchArgs);
                if (apiRes.ok) {
                    return apiRes;
                }
            } catch (_) {}
        }
        if (url.includes('/api/daily-current-affairs')) {
            return new Response('[]', { status: 200, headers: { 'Content-Type': 'application/json' } });
        }
    }

    // Intercept backend Current Affairs calls to serve them completely offline in Capacitor!
    if (isCapacitor && url.includes('/api/daily-current-affairs')) {

        let payload = {};

        if (window.CURRENT_AFFAIRS_DB) {

            // Need to return array for current_affairs parser which expects Array if successful

            // Or wait, window.CURRENT_AFFAIRS_DB is an object map! Let's return just the object?

            // Actually app.js line 1089 checks `if (Array.isArray(data))`. 

            // The API returns the raw parsed JSON which is an array of items for TODAY.

            // But if offline, we can just return an empty array, and it falls back to the database!

            payload = [];

        }

        return new Response(JSON.stringify(payload), {

            status: 200,

            headers: { 'Content-Type': 'application/json' }

        });

    }



    // Intercept backend AI calls

    if (url.includes('/api/gemini')) {

        try {

            const reqBody = typeof arguments[1].body === 'string' ? JSON.parse(arguments[1].body) : arguments[1].body;

            let messages = [];

            let systemInstructionText = "";

            let promptText = "";

            

            if (reqBody.systemInstruction && reqBody.systemInstruction.parts && reqBody.systemInstruction.parts[0].text) {

               systemInstructionText = reqBody.systemInstruction.parts[0].text;

               messages.push({ role: 'system', content: systemInstructionText });

            }

            

            if (reqBody.contents && reqBody.contents.length > 0) {
                reqBody.contents.forEach(turn => {
                    const role = (turn.role === 'model' || turn.role === 'assistant') ? 'assistant' : 'user';
                    const text = (turn.parts || [])
                        .filter(p => p.text)
                        .map(p => p.text)
                        .join('\n');
                    if (text) {
                        messages.push({ role: role, content: text });
                    }
                });
                promptText = messages.filter(m => m.role === 'user').map(m => m.content).join('\n');
            }

            

            // ----------------------------------------------------

            // MULTI-MODEL INTELLIGENT ROUTER

            // ----------------------------------------------------

            let targetAI = 'gemini'; // Default fallback (Notes, Learn/Explain, Current Affairs, etc.)

            const combinedText = (systemInstructionText + " " + promptText).toLowerCase();

            

            // 0. Explicit Override for Detailed Notes -> Gemini

            if (

                combinedText.includes("exhaustive, deep-dive") ||

                combinedText.includes("academic intelligence engine")

            ) {

                targetAI = 'gemini';

            }

            // 1. Groq (MCQs, Flashcards, Revision plans, Subject classification)

            else if (

                combinedText.includes("multiple choice") || 

                combinedText.includes("mcq") ||

                combinedText.includes("flashcard") ||

                combinedText.includes("spaced repetition") ||

                combinedText.includes("revision plan") ||

                combinedText.includes("study plan") ||

                combinedText.includes("classify") ||

                combinedText.includes("categorize")

            ) {

                targetAI = 'cerebras';

            }

            // 2. Gemini (Chatbot / Dronacharya / Tell Me More / Wiki Links)

            else if (

                combinedText.includes("chatbot") || 

                combinedText.includes("dronacharya") ||

                combinedText.includes("conversational") ||

                combinedText.includes("educational preview")

            ) {

                targetAI = 'gemini';

            }

            // 3. Fallback

            else {

                targetAI = 'gemini';

            }

            

            // ----------------------------------------------------

            // API EXECUTION

            // ----------------------------------------------------

            let aiText = "";

            let responseStatus = 200;

            const isJsonRequired = (reqBody.generationConfig?.response_mime_type === 'application/json');

            

            // DIRECT CLIENT-SIDE API CALLS

            let callSuccessful = false;



            let aiFinishReason = 'STOP';

            if (targetAI === 'gemini') {

                try {
                    const geminiCleanBody = Object.assign({}, reqBody);
                    delete geminiCleanBody.model;
                    delete geminiCleanBody.stream;
                    if (geminiCleanBody.generationConfig && geminiCleanBody.generationConfig.response_mime_type) {
                        geminiCleanBody.generationConfig = Object.assign({}, geminiCleanBody.generationConfig, {
                            responseMimeType: geminiCleanBody.generationConfig.response_mime_type
                        });
                        delete geminiCleanBody.generationConfig.response_mime_type;
                    }

                    const res = await originalFetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=PROCESS_ENV_GEMINI_KEY`, {

                        method: 'POST',

                        headers: {

                            'Content-Type': 'application/json'

                        },

                        body: JSON.stringify(geminiCleanBody)

                    });

                    if (!res.ok) throw new Error("Gemini API Error: " + await res.text());

                    const data = await res.json();

                    if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) {

                        aiText = data.candidates[0].content.parts.map(p => p.text).join("");
                        aiFinishReason = data.candidates[0].finishReason || 'STOP';

                    } else {

                        aiText = "";

                    }

                    callSuccessful = true;

                } catch (err) {

                    console.warn("Gemini API call failed, falling back to Cerebras:", err);

                    targetAI = 'cerebras';

                }

            }

            

            if (targetAI === 'cerebras' && !callSuccessful) {

                try {

                    const cerebrasBody = {

                        model: 'gpt-oss-120b',

                        messages: messages,

                        temperature: reqBody.generationConfig?.temperature || 0.7,

                        max_completion_tokens: Math.min(Math.max(reqBody.generationConfig?.maxOutputTokens || 8192, 4096), 32768)

                    };

                    if (isJsonRequired) cerebrasBody.response_format = { type: 'json_object' };



                    const res = await originalFetch('https://api.cerebras.ai/v1/chat/completions', {

                        method: 'POST',

                        headers: {

                            'Content-Type': 'application/json',

                            'Authorization': 'Bearer PROCESS_ENV_CEREBRAS_KEY'

                        },

                        body: JSON.stringify(cerebrasBody)

                    });

                    if (!res.ok) throw new Error("Cerebras API Error: " + await res.text());

                    const data = await res.json();

                    aiText = data.choices?.[0]?.message?.content || "";
                    if (data.choices?.[0]?.finish_reason === 'length') aiFinishReason = 'MAX_TOKENS';

                    callSuccessful = true;

                } catch (err) {

                    throw new Error("Cerebras Fallback Error: " + err.message);

                }

            }

            

            // Reconstruct Gemini format for the frontend parsing logic

            const fakeGeminiResponse = {

                candidates: [

                    { content: { parts: [{ text: aiText }] }, finishReason: aiFinishReason }

                ]

            };

            

            return new Response(JSON.stringify(fakeGeminiResponse), {

                status: responseStatus,

                headers: { 'Content-Type': 'application/json' }

            });

        } catch (e) {

            console.error("AI Intercept Error:", e);

            // Fallback response if offline or errored

            return new Response(JSON.stringify({

                candidates: [{ content: { parts: [{ text: "```json\n[]\n```\n\n_AI uplink failed (" + e.message + "). Working in offline mode._" }] } }]

            }), { status: 200, headers: { 'Content-Type': 'application/json' }});

        }

    }

    

    return originalFetch.apply(window, arguments);

};



// ==========================================

// 0. THEME SWITCHER

// ==========================================

function applyTheme(themeName) {

  if (themeName === 'default') {

    document.documentElement.removeAttribute('data-theme');

  } else {

    document.documentElement.setAttribute('data-theme', themeName);

  }

  localStorage.setItem('tac-revise-theme', themeName);

  

  const modal = document.getElementById('theme-selector-modal');

  if (modal) modal.style.display = 'none';

}



// Load theme on boot

const savedTheme = localStorage.getItem('tac-revise-theme');

if (savedTheme) {

  applyTheme(savedTheme);

}



// ==========================================

// 7. SCREEN SWITCHER & NAVIGATION

// ==========================================



window.updateBreadcrumbs = function() {

  const container = document.getElementById('global-breadcrumbs');

  const list = document.getElementById('breadcrumb-list');

  const schema = document.getElementById('breadcrumb-schema');

  

  if (!container || !list) return;

  

  let breadcrumbs = [];

  

  // Base Home

  breadcrumbs.push({ label: 'Home', action: () => { window.location.hash = 'dashboard'; } });

  

  const screenId = typeof STATE !== 'undefined' ? STATE.currentScreen : 'dashboard';

  

  // Mapping of screens to base names

  const screenNames = {

    'notes': 'Study Material',

    'current-affairs': 'Current Affairs',

    'cbt-mock-hub': 'Mock Tests',

    'ai-console': 'Ask Dronacharya',

    'paper-solver': 'Paper Solver',

    'vocab-builder': 'Vocab Builder',

    'advanced-solver': 'Advanced Solver',

    'question-bank': 'Question Bank'

  };

  

  if (screenId !== 'dashboard' && screenNames[screenId]) {

    breadcrumbs.push({ label: screenNames[screenId], action: () => {

      if (screenId === 'notes') {

        window.location.hash = 'notes';

      } else {

        window.location.hash = screenId;

      }

    }});

  }

  

  // Handle specifics for Notes / Study Material

  if (screenId === 'notes') {

    if (typeof currentSubjectFilter !== 'undefined' && currentSubjectFilter !== 'all' && typeof NOTES_DATABASE !== 'undefined' && NOTES_DATABASE[currentSubjectFilter]) {

      const subject = NOTES_DATABASE[currentSubjectFilter];

      breadcrumbs.push({ label: subject.title, action: () => {

         const subjectsView = document.getElementById('notes-view-subjects');

         const chaptersView = document.getElementById('notes-view-chapters');

         const contentView = document.getElementById('notes-view-content');

         if (chaptersView) chaptersView.style.display = 'block';

         if (contentView) contentView.style.display = 'none';

         if (subjectsView) subjectsView.style.display = 'none';

         updateBreadcrumbs();

      }});

      

      const contentView = document.getElementById('notes-view-content');

      

      if (contentView && contentView.style.display === 'block') {

         // We are in a specific topic

         if (typeof selectedChapterId !== 'undefined' && typeof selectedTopicId !== 'undefined') {

            const chapter = subject.chapters.find(c => c.id === selectedChapterId);

            if (chapter) {

               breadcrumbs.push({ label: chapter.title, action: () => {

                 const chaptersView = document.getElementById('notes-view-chapters');

                 const contentView = document.getElementById('notes-view-content');

                 if (chaptersView) chaptersView.style.display = 'block';

                 if (contentView) contentView.style.display = 'none';

                 updateBreadcrumbs();

               }}); 

               

               const topic = chapter.topics.find(t => t.id === selectedTopicId);

               if (topic) {

                  breadcrumbs.push({ label: topic.title, action: null }); 

               }

            }

         }

      }

    }

  }

  

  // Render HTML

  if (breadcrumbs.length <= 1) {

    container.style.display = 'none'; // Only Home, don't show

    if (schema) schema.textContent = '{}';

    return;

  }

  

  container.style.display = 'block';

  list.innerHTML = '';

  

  const schemaList = [];

  const origin = window.location.origin;

  const path = window.location.pathname;

  

  const svgChevron = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`;

  

  breadcrumbs.forEach((item, index) => {

    const isLast = index === breadcrumbs.length - 1;

    const li = document.createElement('li');

    li.className = 'breadcrumb-item' + (isLast ? ' active' : '');

    if (isLast) li.setAttribute('aria-current', 'page');

    

    const element = isLast ? document.createElement('span') : document.createElement('a');

    element.className = 'breadcrumb-link';

    

    // Add title attribute for tooltip

    element.title = item.label;

    

    // Add Home icon for the first item

    if (index === 0 && item.label === 'Home') {

      element.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: middle;"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`;

    } else {

      element.textContent = item.label;

    }

    

    if (!isLast && item.action) {

      element.href = '#';

      element.addEventListener('click', (e) => {

        e.preventDefault();

        item.action();

      });

    }

    

    li.appendChild(element);

    

    if (!isLast) {

      const sep = document.createElement('span');

      sep.className = 'breadcrumb-separator';

      sep.innerHTML = svgChevron;

      sep.setAttribute('aria-hidden', 'true');

      li.appendChild(sep);

    }

    

    list.appendChild(li);

    

    schemaList.push({

      "@type": "ListItem",

      "position": index + 1,

      "name": item.label,

      "item": isLast ? origin + path : origin + path + "#" + encodeURIComponent(item.label)

    });

  });

  

  // Render Schema

  if (schema) {

    const jsonLd = {

      "@context": "https://schema.org",

      "@type": "BreadcrumbList",

      "itemListElement": schemaList

    };

    schema.textContent = JSON.stringify(jsonLd, null, 2);

  }

};



window.smartBack = function(fallbackHash) {

  if (window.history.length > 2) {

    window.history.back();

  } else {

    window.location.hash = fallbackHash;

  }

};



window.backToNotesSubjects = function(pushState = true) {

  if (pushState) {

    window.smartBack('notes');

    return;

  }

  currentSubjectFilter = 'all';

  const subjectsView = document.getElementById('notes-view-subjects');

  const chaptersView = document.getElementById('notes-view-chapters');

  const contentView = document.getElementById('notes-view-content');

  if (subjectsView) subjectsView.style.display = 'block';

  if (chaptersView) chaptersView.style.display = 'none';

  if (contentView) contentView.style.display = 'none';

  renderNotesBrowser();

  updateBreadcrumbs();

};





// --- LIVE STATUS POLLER ---

window.statusPollerInterval = null;



window.startStatusPoller = function() {

  if (window.statusPollerInterval) return; // Already running

  console.log("Starting live status poller...");

  window.statusPollerInterval = setInterval(async () => {

    await window.checkApprovalStatus();

  }, 15000);

};



window.checkApprovalStatus = async function() {

  if (!window.supabaseClient || !STATE || !STATE.activeProfile || !STATE.activeProfile.id) return;

  try {

    const { data } = await window.supabaseClient.from('user_profiles').select('status').eq('id', STATE.activeProfile.id).single();

    if (data && data.status) {

      const newStatus = data.status;

      if (newStatus !== STATE.activeProfile.status) {

        console.log("Status changed to:", newStatus);

        STATE.activeProfile.status = newStatus;

        if (newStatus === 'active') {

           stopStatusPoller();

           switchScreen('dashboard');

           alert('Your account has been approved! Welcome.');

        } else if (newStatus === 'locked') {

           switchScreen('locked');

        } else if (newStatus === 'pending_payment') {

           switchScreen('onboarding-payment');

        }

      }

    }

  } catch (e) {

    console.error("Poller error:", e);

  }

};



window.addEventListener('visibilitychange', () => {

  if (document.visibilityState === 'visible' && STATE && STATE.activeProfile && STATE.activeProfile.status !== 'active') {

    window.checkApprovalStatus();

  }

});



window.addEventListener('online', () => {

  if (STATE && STATE.activeProfile && STATE.activeProfile.status !== 'active') {

    window.checkApprovalStatus();

  }

});



window.stopStatusPoller = function() {

  if (window.statusPollerInterval) {

    clearInterval(window.statusPollerInterval);

    window.statusPollerInterval = null;

    console.log("Stopped live status poller.");

  }

};

// -------------------------



// --- ADMIN DASHBOARD POLLER ---

window.adminPollerInterval = null;



window.startAdminPoller = function() {

  if (window.adminPollerInterval) return;

  console.log("Starting Admin Dashboard live poller...");

  window.adminPollerInterval = setInterval(() => {

    if (STATE.currentScreen === 'admin' && typeof renderAdminDashboard === 'function') {

      renderAdminDashboard();

    }

  }, 5000);

};



window.stopAdminPoller = function() {

  if (window.adminPollerInterval) {

    clearInterval(window.adminPollerInterval);

    window.adminPollerInterval = null;

    console.log("Stopped Admin Dashboard live poller.");

  }

};

// -----------------------------



function switchScreen(screenId, pushState = true) {

  if (pushState) {

    history.pushState(null, null, '#' + screenId);

  }

  // --- ROUTE MIDDLEWARE GUARD ---

  if (typeof STATE !== 'undefined' && STATE.activeProfile) {

    const status = STATE.activeProfile.status;

    if (status && status !== 'active' && screenId !== 'onboarding-payment' && screenId !== 'locked') {

      console.warn('Access denied. Redirecting to payment/locked screen. Current status:', status);

      screenId = status === 'locked' ? 'locked' : 'onboarding-payment';

    }

    

    // Admin Guard

    if (screenId === 'admin' && STATE.activeProfile.email !== 'trayodh@gmail.com') {

      alert('Unauthorized: Admin access only.');

      screenId = 'dashboard';

    }

  }

  // ------------------------------



  STATE.currentScreen = screenId;

  

  if (screenId === 'locked' || screenId === 'onboarding-payment') {

    document.body.classList.add('locked-mode');

  } else {

    document.body.classList.remove('locked-mode');

  }

  

  if (screenId === 'onboarding-payment' || screenId === 'locked') {

    if (typeof startStatusPoller === 'function') startStatusPoller();

  } else {

    if (typeof stopStatusPoller === 'function') stopStatusPoller();

  }

  

  if (screenId === 'admin') {

    if (typeof startAdminPoller === 'function') startAdminPoller();

  } else {

    if (typeof stopAdminPoller === 'function') stopAdminPoller();

  }



  

  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));

  document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));

  

  const targetScreen = document.getElementById(`screen-${screenId}`);

  if (targetScreen) 

    targetScreen.classList.add("active");

  

  

  const navItem = document.querySelector(`.nav-item[data-screen="${screenId}"]`);

  if (navItem) {

    navItem.classList.add("active");

  }

  

  if (screenId === "notes") {

    // Reset to subjects view (handleRoute will override for deep-link URLs)
    var sv = document.getElementById("notes-view-subjects");
    var cv = document.getElementById("notes-view-content");
    var chv = document.getElementById("notes-view-chapters");
    if (sv && cv && chv) {
      sv.style.display = "block"; sv.classList.add("active");
      cv.style.display = "none"; cv.classList.remove("active");
      chv.style.display = "none"; chv.classList.remove("active");
    }
    renderNotesBrowser();

  } else if (screenId === "current-affairs") {

    renderCurrentAffairsHub();

  } else if (screenId === "cbt-mock-hub") {

    renderCbtMockHub();

  } else if (screenId === "paper-solver") {

    renderPaperSolver();

  } else if (screenId === "advanced-solver") {

    renderAdvancedSolver();

  } else if (screenId === "admin") {

    if (typeof renderAdminDashboard === 'function') renderAdminDashboard();

  } else if (screenId === "ai-console") {

    renderAiConsoleSuggestions();

  } else if (screenId === "vocab-builder") {

    renderVocabBuilder();

  } else if (screenId === "question-bank") {

    renderQuestionBank('gs');

  }

  updateBreadcrumbs();

}



window.tellMeMoreHistoryStack = [];



window.initiateTellMeMore = function(contextData) {

  // Save scroll position and screen

  const mainScrollY = window.scrollY;

  const currentScreenId = STATE.currentScreen;

  

  window.tellMeMoreHistoryStack.push({

    screen: currentScreenId,

    scrollY: mainScrollY,

  });



  // Navigate to AI Console

  switchScreen('ai-console');



  // Trigger AI context

  if (typeof window.startTellMeMoreAI === 'function') {

    setTimeout(() => window.startTellMeMoreAI(contextData), 100);

  } else {

    console.warn("startTellMeMoreAI function is not defined.");

  }

};



// Bind Navigation Click Handlers

document.querySelectorAll(".nav-item").forEach(item => {

  item.addEventListener("click", (e) => {

    e.preventDefault();

    const screenId = item.getAttribute("data-screen");

    if (!screenId) return;

    if (window.location.hash === '#' + screenId) {

      if (typeof window.handleRoute === 'function') {

        window.handleRoute();

      } else {

        switchScreen(screenId);

      }

    } else {

      window.location.hash = screenId;

    }

  });

});



// ==========================================

// ==========================================

// 8. NOTES & FORMULAS HUB MODULE

// ==========================================

let currentSubjectFilter = "all";

let selectedSubjectId = null;

let selectedChapterId = null;

let selectedTopicId = null;

let activeNotesTab = 'notes'; // 'notes' | 'formulas' | 'mindmap'

let notesSearchQuery = '';

let currentExamTagFilter = 'all'; // 'all' | 'NDA' | 'CDS' | 'AFCAT'

let distractionFreeMode = false;



function updateNotesProgressBar() {

  const container = document.getElementById("notes-progress-bar-container");

  if (!container) return;

  

  let total = 0;

  let completed = 0;

  

  for (const subjectId in NOTES_DATABASE) {

    if (currentSubjectFilter !== "all" && currentSubjectFilter !== subjectId) {

      continue;

    }

    const subject = NOTES_DATABASE[subjectId];

    subject.chapters.forEach(c => {

      c.topics.forEach(t => {

        total++;

        if (STATE.syllabusProgress[t.id] === 'completed') {

          completed++;

        }

      });

    });

  }

  

  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const subjectName = currentSubjectFilter === "all" ? "All Subjects" : NOTES_DATABASE[currentSubjectFilter].title;

  

  container.innerHTML = `

    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; font-size:0.9rem;">

      <span style="font-weight:600; color:var(--text-primary);"><span style="color:var(--accent);">TAC</span> ${subjectName} Progress</span>

      <span style="font-family:var(--font-mono); font-weight:700; color:var(--accent);">${completed}/${total} Mastered (${pct}%)</span>

    </div>

    <div style="width:100%; height:6px; background:rgba(255,255,255,0.05); border-radius:3px; overflow:hidden; border:1px solid rgba(255,255,255,0.03);">

      <div style="width:${pct}%; height:100%; background:linear-gradient(90deg, var(--accent-dark) 0%, var(--accent) 100%); transition: width 0.4s ease; box-shadow:0 0 8px var(--accent);"></div>

    </div>

  `;

}



function getFilteredTopicsList() {

  const list = [];

  for (const subjectId in NOTES_DATABASE) {

    if (currentSubjectFilter !== "all" && currentSubjectFilter !== subjectId) {

      continue;

    }

    const subject = NOTES_DATABASE[subjectId];

    subject.chapters.forEach(chapter => {

      chapter.topics.forEach(topic => {

        list.push({

          subjectId,

          chapterId: chapter.id,

          topicId: topic.id,

          title: topic.title

        });

      });

    });

  }

  return list;

}



const TOPIC_WEIGHTAGE_MAP = {

  // Mathematics

  "trig-identities": "15 Qs (~37.5 Marks)",

  "inverse-trig": "5 Qs (~12.5 Marks)",

  "quadratic-eq": "6 Qs (~15 Marks)",

  "complex-numbers": "6 Qs (~15 Marks)",

  "straight-lines": "5 Qs (~12.5 Marks)",

  "central-tendency": "6 Qs (~15 Marks)",

  "data-interpretation": "5 Qs (~12.5 Marks)",

  "limits-continuity": "5 Qs (~12.5 Marks)",

  "differentiation": "8 Qs (~20 Marks)",

  "integration": "10 Qs (~25 Marks)",

  "syl-matrices": "9 Qs (~22.5 Marks)",

  "syl-probability": "10 Qs (~25 Marks)",

  "lines-angles-triangles": "6 Qs (~15 Marks)",

  "circles-polygons": "5 Qs (~12.5 Marks)",

  "area-perimeter": "6 Qs (~15 Marks)",

  "surface-area-volume": "6 Qs (~15 Marks)",

  "percentages-profit-loss": "5 Qs (~12.5 Marks)",

  "ratios-averages": "5 Qs (~12.5 Marks)",

  "time-distance": "6 Qs (~15 Marks)",

  "syl-numerical-speed": "4 Qs (~10 Marks)",

  "syl-numerical-ratios": "4 Qs (~10 Marks)",



  // English

  "parts-of-speech": "10 Qs (~8.3 Marks)",

  "tenses-complete": "10 Qs (~8.3 Marks)",

  "subject-verb-agreement": "10 Qs (~8.3 Marks)",

  "sentence-structure": "5 Qs (~4.2 Marks)",

  "voice-conversion": "10 Qs (~8.3 Marks)",

  "narration-speech": "10 Qs (~8.3 Marks)",

  "modifiers": "5 Qs (~4.2 Marks)",

  "punctuation-basics": "5 Qs (~4.2 Marks)",

  "transformation-sentences": "5 Qs (~4.2 Marks)",

  "synonyms-antonyms-detailed": "20 Qs (~16.6 Marks)",

  "one-word-substitution": "10 Qs (~8.3 Marks)",

  "idioms-phrases": "10 Qs (~8.3 Marks)",

  "phrasal-verbs": "5 Qs (~4.2 Marks)",

  "reading-comprehension": "15 Qs (~12.5 Marks)",

  "error-detection": "10 Qs (~8.3 Marks)",

  "sentence-improvement": "10 Qs (~8.3 Marks)",

  "ordering-rearrangement": "10 Qs (~8.3 Marks)",

  "fill-blanks-cloze": "10 Qs (~8.3 Marks)",



  // Polity

  "preamble": "2 Qs (~1.7 Marks)",

  "schedules": "2 Qs (~1.7 Marks)",

  "fundamental-rights": "5 Qs (~4.2 Marks)",

  "dpsp": "4 Qs (~3.3 Marks)",

  "citizenship": "2 Qs (~1.7 Marks)",

  "president": "3 Qs (~2.5 Marks)",

  "parliament": "6 Qs (~5.0 Marks)",

  "goverment-executives": "3 Qs (~2.5 Marks)",

  "judiciary": "4 Qs (~3.3 Marks)",

  "panchayati-raj": "2 Qs (~1.7 Marks)",

  "amendments-parts": "3 Qs (~2.5 Marks)",

  "important-articles": "3 Qs (~2.5 Marks)",

  "positions-tenures": "2 Qs (~1.7 Marks)",

  "constitutional-bodies": "3 Qs (~2.5 Marks)",

  "governance-emergency": "2 Qs (~1.7 Marks)",

  "polity-federal-structure": "2 Qs (~1.7 Marks)",

  "polity-rpa": "2 Qs (~1.7 Marks)",



  // History

  "what-is-history": "1 Qs (~0.8 Marks)",

  "sources-indian-history": "2 Qs (~1.7 Marks)",

  "dating-systems": "1 Qs (~0.8 Marks)",

  "stone-age": "2 Qs (~1.7 Marks)",

  "chalcolithic-age": "2 Qs (~1.7 Marks)",

  "rock-art": "1 Qs (~0.8 Marks)",

  "indus-valley-civilization": "3 Qs (~2.5 Marks)",

  "vedic-age": "2 Qs (~1.7 Marks)",

  "mahajanapadas": "2 Qs (~1.7 Marks)",

  "magadha-expansion": "2 Qs (~1.7 Marks)",

  "buddhism-jainism": "4 Qs (~3.3 Marks)",

  "mauryan-period": "3 Qs (~2.5 Marks)",

  "post-mauryan-india": "2 Qs (~1.7 Marks)",

  "gupta-period": "2 Qs (~1.7 Marks)",

  "south-indian-kingdoms": "3 Qs (~2.5 Marks)",

  "ancient-indian-culture": "2 Qs (~1.7 Marks)",

  "early-medieval-india": "2 Qs (~1.7 Marks)",

  "delhi-sultanate": "3 Qs (~2.5 Marks)",

  "custom-history-topic": "3 Qs (~2.5 Marks)",

  "vijayanagara-empire": "3 Qs (~2.5 Marks)",

  "bahmani-deccan-sultanates": "2 Qs (~1.7 Marks)",

  "mughal-empire": "4 Qs (~3.3 Marks)",

  "marathas": "2 Qs (~1.7 Marks)",

  "bhakti-movement": "2 Qs (~1.7 Marks)",

  "sufi-movement": "2 Qs (~1.7 Marks)",

  "sikh-history": "2 Qs (~1.7 Marks)",

  "european-arrival": "2 Qs (~1.7 Marks)",

  "british-expansion": "2 Qs (~1.7 Marks)",

  "economic-impact-british": "2 Qs (~1.7 Marks)",

  "socio-religious-reform": "3 Qs (~2.5 Marks)",

  "revolt-1857": "3 Qs (~2.5 Marks)",

  "governor-generals-viceroys": "4 Qs (~3.3 Marks)",

  "constitutional-development": "3 Qs (~2.5 Marks)",

  "freedom-movement": "8 Qs (~6.6 Marks)",

  "post-independence-consolidation": "2 Qs (~1.7 Marks)",

  "revolutions": "2 Qs (~1.7 Marks)",

  "world-war-i": "2 Qs (~1.7 Marks)",

  "interwar-period": "2 Qs (~1.7 Marks)",

  "world-war-ii": "2 Qs (~1.7 Marks)",

  "cold-war": "2 Qs (~1.7 Marks)",

  "international-institutions": "2 Qs (~1.7 Marks)",

  "architecture": "3 Qs (~2.5 Marks)",

  "paintings": "2 Qs (~1.7 Marks)",



  // Geography

  "universe-solar-system": "3 Qs (~2.5 Marks)",

  "earth-atmosphere": "3 Qs (~2.5 Marks)",

  "climatology-clouds": "3 Qs (~2.5 Marks)",

  "geomorphology-rocks": "4 Qs (~3.3 Marks)",

  "world-geography-mountains": "5 Qs (~4.2 Marks)",

  "world-geography-straits-deserts": "5 Qs (~4.2 Marks)",

  "syl-geog": "6 Qs (~5.0 Marks)",

  "india-forests-wetlands": "4 Qs (~3.3 Marks)",

  "india-resources-farming": "4 Qs (~3.3 Marks)",

  "india-transport-routes": "4 Qs (~3.3 Marks)",

  "india-national-parks": "5 Qs (~4.2 Marks)",

  "mapping-borders-capitals": "4 Qs (~3.3 Marks)",

  "geog-industries": "3 Qs (~2.5 Marks)",

  "geog-geopolitics": "3 Qs (~2.5 Marks)",

  "geography-pyq-trends-topic": "Trend Analysis",



  // Economics

  "econ-concepts": "5 Qs (~4.2 Marks)",

  "econ-poverty-employment": "4 Qs (~3.3 Marks)",

  "rbi-monetary-policy": "6 Qs (~5.0 Marks)",

  "econ-budget-fiscal": "5 Qs (~4.2 Marks)",

  "econ-trade-bop": "4 Qs (~3.3 Marks)",

  "econ-reforms": "3 Qs (~2.5 Marks)",

  "five-year-plans": "3 Qs (~2.5 Marks)",

  "external-sector-institutions": "3 Qs (~2.5 Marks)",

  "econ-govt-schemes": "4 Qs (~3.3 Marks)",



  // Physics

  "reflection-refraction": "6 Qs (~5.0 Marks)",

  "newtons-laws": "5 Qs (~4.2 Marks)",

  "syl-exercises": "4 Qs (~3.3 Marks)",

  "physics-sound": "3 Qs (~2.5 Marks)",

  "physics-em-waves": "3 Qs (~2.5 Marks)",

  "physics-heat": "4 Qs (~3.3 Marks)",

  "physics-electricity-magnetism": "5 Qs (~4.2 Marks)",

  "physics-nuclear-basics": "3 Qs (~2.5 Marks)",

  "physics-units-everyday": "4 Qs (~3.3 Marks)",

  "physics-pyq-trends-topic": "Trend Analysis",



  // Chemistry

  "acids-bases": "4 Qs (~3.3 Marks)",

  "syl-numerical": "4 Qs (~3.3 Marks)",

  "metals-alloys": "4 Qs (~3.3 Marks)",

  "reactivity-series": "3 Qs (~2.5 Marks)",

  "carbon-compounds": "3 Qs (~2.5 Marks)",

  "chemistry-numericals": "3 Qs (~2.5 Marks)",

  "chemistry-everyday-fertilisers": "4 Qs (~3.3 Marks)",

  "environmental-chemistry": "3 Qs (~2.5 Marks)",



  // Biology

  "cell-structure": "4 Qs (~3.3 Marks)",

  "human-systems": "6 Qs (~5.0 Marks)",

  "diseases": "5 Qs (~4.2 Marks)",

  "immunity-vaccines": "4 Qs (~3.3 Marks)",

  "plant-kingdom": "3 Qs (~2.5 Marks)",

  "animal-kingdom": "3 Qs (~2.5 Marks)",

  "plant-reproduction": "3 Qs (~2.5 Marks)",

  "biology-ecology-basics": "4 Qs (~3.3 Marks)",



  // Military Aptitude

  "rank-equivalence": "3 Qs (~7.5 Marks)",

  "commands": "3 Qs (~7.5 Marks)",

  "defence-organisations-weapons": "4 Qs (~10.0 Marks)",

  "bilateral-exercises": "4 Qs (~10.0 Marks)",

  "missiles-systems": "4 Qs (~10.0 Marks)",



  // Current Affairs

  "ca-schemes": "5 Qs (~4.2 Marks)",

  "ca-relations": "5 Qs (~4.2 Marks)",

  "ca-policies": "4 Qs (~3.3 Marks)",

  "ca-summits": "4 Qs (~3.3 Marks)",

  "ca-reports": "3 Qs (~2.5 Marks)",

  "ca-judgments": "3 Qs (~2.5 Marks)",

  "ca-awards": "3 Qs (~2.5 Marks)",

  "ca-economic-measures": "3 Qs (~2.5 Marks)",

  "ca-science-tech-space": "4 Qs (~3.3 Marks)",

  "ca-upsc-master-framework": "Trend Analysis",



  // Environment

  "env-hotspots": "3 Qs (~2.5 Marks)",

  "env-conservation": "3 Qs (~2.5 Marks)",

  "env-species": "3 Qs (~2.5 Marks)",

  "env-treaties": "4 Qs (~3.3 Marks)",

  "env-laws": "3 Qs (~2.5 Marks)",

  "env-renewable": "3 Qs (~2.5 Marks)",

  "env-pollution": "3 Qs (~2.5 Marks)",

  // Granular Track-4 Expansion
  "env-ecology-ecosystems": "4 Qs (~3.3 Marks)",
  "env-biogeochemical-cycles": "2 Qs (~1.7 Marks)",
  "env-terrestrial-aquatic-biomes": "3 Qs (~2.5 Marks)",
  "env-wetlands-ramsar": "3 Qs (~2.5 Marks)",
  "env-mangroves-coral-reefs": "3 Qs (~2.5 Marks)",
  "env-forests-isfr": "3 Qs (~2.5 Marks)",
  "env-climate-science-ghg": "4 Qs (~3.3 Marks)",
  "env-waste-eia-rules": "2 Qs (~1.7 Marks)",
  "env-disaster-management": "2 Qs (~1.7 Marks)",
  "env-sustainable-sdgs": "2 Qs (~1.7 Marks)",
  "env-movements-organizations": "3 Qs (~2.5 Marks)",
  "physics-kinematics-projectiles": "4 Qs (~3.3 Marks)",
  "physics-friction-dynamics": "3 Qs (~2.5 Marks)",
  "physics-rotational-motion": "3 Qs (~2.5 Marks)",
  "physics-gravitation-satellites": "4 Qs (~3.3 Marks)",
  "physics-properties-matter": "4 Qs (~3.3 Marks)",
  "physics-thermodynamics-ktg": "4 Qs (~3.3 Marks)",
  "physics-shm-waves": "3 Qs (~2.5 Marks)",
  "physics-optical-instruments": "4 Qs (~3.3 Marks)",
  "physics-wave-optics": "3 Qs (~2.5 Marks)",
  "physics-electrostatics-capacitors": "4 Qs (~3.3 Marks)",
  "physics-current-circuits": "5 Qs (~4.2 Marks)",
  "physics-emi-ac": "4 Qs (~3.3 Marks)",
  "physics-modern-photoelectric": "3 Qs (~2.5 Marks)",
  "physics-semiconductors-logic": "3 Qs (~2.5 Marks)",
  "chem-matter-separation": "3 Qs (~2.5 Marks)",
  "chem-gas-laws-states": "3 Qs (~2.5 Marks)",
  "chem-atomic-quantum": "4 Qs (~3.3 Marks)",
  "chem-periodic-trends": "3 Qs (~2.5 Marks)",
  "chem-thermodynamics-energetics": "2 Qs (~1.7 Marks)",
  "chem-equilibrium-kinetics": "3 Qs (~2.5 Marks)",
  "chem-redox-electrochemistry": "3 Qs (~2.5 Marks)",
  "chem-solutions-colligative": "2 Qs (~1.7 Marks)",
  "chem-hydrogen-s-block": "3 Qs (~2.5 Marks)",
  "chem-p-d-block-coordination": "3 Qs (~2.5 Marks)",
  "chem-hydrocarbons-functional": "3 Qs (~2.5 Marks)",
  "chem-biomolecules-polymers": "3 Qs (~2.5 Marks)",
  "bio-biomolecules-enzymes": "3 Qs (~2.5 Marks)",
  "bio-biological-classification": "3 Qs (~2.5 Marks)",
  "bio-plant-morphology-anatomy": "3 Qs (~2.5 Marks)",
  "bio-photosynthesis-nutrition": "3 Qs (~2.5 Marks)",
  "bio-animal-tissues-anatomy": "2 Qs (~1.7 Marks)",
  "bio-digestive-nutrition": "3 Qs (~2.5 Marks)",
  "bio-respiratory-circulatory": "4 Qs (~3.3 Marks)",
  "bio-excretory-locomotion": "2 Qs (~1.7 Marks)",
  "bio-nervous-sensory": "3 Qs (~2.5 Marks)",
  "bio-endocrine-hormones": "3 Qs (~2.5 Marks)",
  "bio-human-reproduction": "2 Qs (~1.7 Marks)",
  "bio-genetics-biotech-evolution": "4 Qs (~3.3 Marks)",
  "econ-micro-demand-supply": "3 Qs (~2.5 Marks)",
  "econ-market-structures": "2 Qs (~1.7 Marks)",
  "econ-national-income": "4 Qs (~3.3 Marks)",
  "econ-inflation-cycles": "4 Qs (~3.3 Marks)",
  "econ-financial-markets": "3 Qs (~2.5 Marks)",
  "econ-taxation-gst": "4 Qs (~3.3 Marks)",
  "econ-agriculture-food-security": "3 Qs (~2.5 Marks)",
  "econ-industry-infrastructure": "3 Qs (~2.5 Marks)",
  "econ-digital-fintech-defence": "2 Qs (~1.7 Marks)",
  "polity-historical-making": "4 Qs (~3.3 Marks)",
  "polity-union-territory-states": "2 Qs (~1.7 Marks)",
  "polity-writs-exceptions": "3 Qs (~2.5 Marks)",
  "polity-parliament-procedure": "4 Qs (~3.3 Marks)",
  "polity-state-legislature": "2 Qs (~1.7 Marks)",
  "polity-high-courts-tribunals": "3 Qs (~2.5 Marks)",
  "polity-uts-scheduled-areas": "2 Qs (~1.7 Marks)",
  "polity-non-constitutional-bodies": "3 Qs (~2.5 Marks)",
  "polity-official-language-services": "2 Qs (~1.7 Marks)",
  "polity-special-provisions": "3 Qs (~2.5 Marks)",
  "polity-landmark-judgments": "3 Qs (~2.5 Marks)"

};



function getTopicWeightage(topicId, subjectId) {

  if (TOPIC_WEIGHTAGE_MAP[topicId]) {

    return TOPIC_WEIGHTAGE_MAP[topicId];

  }

  // Fallbacks based on subject

  switch (subjectId) {

    case 'mathematics':

      return '4-6 Qs (~10-15 Marks)';

    case 'english':

      return '5-10 Qs (~4-8 Marks)';

    case 'military-aptitude':

      return '3-5 Qs';

    default:

      return '3-4 Qs (~2.5-3.3 Marks)';

  }

}



function getTopicExams(topicId, subjectId) {

  const syllabusText = window.OFFICIAL_SYLLABUS_DATA ? window.OFFICIAL_SYLLABUS_DATA[topicId] : null;

  let exams = [];

  if (syllabusText) {

    const examMatch = syllabusText.match(/Exams:\s*([^.]+)/i);

    if (examMatch) {

      const text = examMatch[1].toLowerCase();

      if (text.includes('all')) {

        exams = ['NDA', 'CDS', 'AFCAT'];

      } else {

        if (text.includes('nda')) exams.push('NDA');

        if (text.includes('cds')) exams.push('CDS');

        if (text.includes('afcat')) exams.push('AFCAT');

      }

    }

  }

  

  if (exams.length === 0) {

    if (topicId.startsWith('acids-') || topicId === 'syl-numerical' || topicId === 'metals-alloys' || 

        topicId === 'reactivity-series' || topicId === 'carbon-compounds' || topicId === 'chemistry-numericals' || 

        topicId === 'chemistry-everyday-fertilisers' || topicId === 'environmental-chemistry') {

      exams = ['NDA', 'CDS'];

    } else if (subjectId === 'mathematics') {

      if (['trig-identities', 'central-tendency'].includes(topicId)) {

        exams = ['NDA', 'CDS', 'AFCAT'];

      } else if (['inverse-trig', 'complex-numbers', 'limits-continuity', 'differentiation', 'integration'].includes(topicId)) {

        exams = ['NDA'];

      } else if (['syl-numerical-speed', 'syl-numerical-ratios'].includes(topicId)) {

        exams = ['AFCAT'];

      } else {

        exams = ['NDA', 'CDS'];

      }

    } else if (subjectId === 'military-aptitude') {

      if (topicId.startsWith('afcat-r-')) {

        if (['afcat-r-clock-calendar', 'afcat-r-venn', 'afcat-r-fig-analogy', 'afcat-r-fig-class-series', 

             'afcat-r-fig-completion', 'afcat-r-embedded', 'afcat-r-dot', 'afcat-r-cube-dice', 'afcat-r-fig-coding'].includes(topicId)) {

          exams = ['AFCAT'];

        } else {

          exams = ['CDS', 'AFCAT'];

        }

      } else if (topicId.startsWith('syl-afcat-')) {

        exams = ['AFCAT'];

      } else {

        exams = ['NDA', 'CDS', 'AFCAT'];

      }

    } else if (subjectId === 'english') {

      if (['modifiers', 'transformation-sentences'].includes(topicId)) {

        exams = ['CDS'];

      } else if (['sentence-improvement', 'ordering-rearrangement'].includes(topicId)) {

        exams = ['NDA', 'CDS'];

      } else {

        exams = ['NDA', 'CDS', 'AFCAT'];

      }

    } else {

      exams = ['NDA', 'CDS', 'AFCAT'];

    }

  }

  return exams;

}



// -- Drill-Down View Logic for Notes --

window.openNotesSubject = function(subjectId, pushState = true) {

    if (pushState) window.location.hash = 'notes/' + subjectId;

    if (STATE.currentScreen !== 'notes') {

      switchScreen('notes', false);

    }

    currentSubjectFilter = subjectId;

    const subjData = NOTES_DATABASE[subjectId];

  if (subjData) {

    document.getElementById('notes-active-subject-title').innerText = subjData.title;

  }

  

  // Update Views

  document.querySelectorAll('#screen-notes .full-page-view').forEach(el => {

    el.style.display = 'none';

    el.classList.remove('active');

  });

  const chaptersView = document.getElementById('notes-view-chapters');

  if(chaptersView) {

    chaptersView.style.display = 'block';

    chaptersView.classList.add('active');

  }

  

  renderNotesBrowser();

  updateBreadcrumbs();

};



window.backToNotesChapters = function(pushState = true) {

  if (pushState && selectedSubjectId) {

    window.smartBack('notes/' + selectedSubjectId);

    return;

  }

  document.querySelectorAll('#screen-notes .full-page-view').forEach(el => {

    el.style.display = 'none';

    el.classList.remove('active');

  });

  const chaptersView = document.getElementById('notes-view-chapters');

  if(chaptersView) {

    chaptersView.style.display = 'block';

    chaptersView.classList.add('active');

  }

};



function renderNotesBrowser() {

  const accordionList = document.getElementById("notes-accordion-list");

  if (!accordionList) return;

  accordionList.innerHTML = "";

  

  // Render Legend

  const legendDiv = document.createElement("div");

  legendDiv.style.display = "flex";

  legendDiv.style.alignItems = "center";

  legendDiv.style.justifyContent = "space-between";

  legendDiv.style.padding = "8px 12px";

  legendDiv.style.marginBottom = "12px";

  legendDiv.style.background = "rgba(255, 255, 255, 0.02)";

  legendDiv.style.border = "1px solid rgba(255, 255, 255, 0.05)";

  legendDiv.style.borderRadius = "6px";

  legendDiv.style.fontSize = "0.7rem";

  legendDiv.style.fontFamily = "var(--font-mono)";

  legendDiv.style.color = "var(--text-secondary)";

  legendDiv.innerHTML = `

    <span style="font-weight: 700; color: var(--text-muted);">EXAMS:</span>

    <span style="display:flex; align-items:center; gap:4px;"><span style="display:inline-block; width:6px; height:6px; border-radius:50%; background:#ef4444;"></span>NDA</span>

    <span style="display:flex; align-items:center; gap:4px;"><span style="display:inline-block; width:6px; height:6px; border-radius:50%; background:#87a96b;"></span>CDS</span>

    <span style="display:flex; align-items:center; gap:4px;"><span style="display:inline-block; width:6px; height:6px; border-radius:50%; background:#38bdf8;"></span>AFCAT</span>

  `;

  accordionList.appendChild(legendDiv);

  

  updateNotesProgressBar();

  

  for (const subjectId in NOTES_DATABASE) {

    if (currentSubjectFilter !== "all" && currentSubjectFilter !== subjectId) {

      continue;

    }

    

    const subject = NOTES_DATABASE[subjectId];

    

    // Filter chapters and topics by search query

    const filteredChapters = [];

    subject.chapters.forEach(chapter => {

      const filteredTopics = chapter.topics.filter(topic => {

        const query = notesSearchQuery.toLowerCase();

        const exams = getTopicExams(topic.id, subjectId);

        const matchesQuery = topic.title.toLowerCase().includes(query) ||

                             (topic.notes && topic.notes.toLowerCase().includes(query));

        const matchesExam = currentExamTagFilter === "all" || exams.includes(currentExamTagFilter);

        return matchesQuery && matchesExam;

      });

      

      if (filteredTopics.length > 0) {

        filteredChapters.push({

          ...chapter,

          topics: filteredTopics

        });

      }

    });

    

    if (filteredChapters.length === 0 && !subject.title.toLowerCase().includes(notesSearchQuery.toLowerCase())) {

      continue;

    }

    

    const displayChapters = filteredChapters.length > 0 ? filteredChapters : subject.chapters;

    

    const accordionGroup = document.createElement("div");

    accordionGroup.className = "accordion-group";

    

    // Calculate progress for this subject

    const totalTopics = subject.chapters.reduce((sum, c) => sum + c.topics.length, 0);

    let completedTopics = 0;

    subject.chapters.forEach(c => {

      c.topics.forEach(t => {

        if (STATE.syllabusProgress[t.id] === 'completed') {

          completedTopics++;

        }

      });

    });

    const pct = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

    

    const header = document.createElement("div");

    header.className = "accordion-header";

    header.innerHTML = `

      <div style="display:flex; flex-direction:column; gap:2px;">

        <span style="font-weight:600;">${subject.title}</span>

        <span style="font-size:0.7rem; color:var(--text-muted); font-family:var(--font-mono);">${completedTopics}/${totalTopics} Mastered (${pct}%)</span>

      </div>

      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor">

        <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />

      </svg>

    `;

    

    const content = document.createElement("div");

    content.className = "accordion-content";

    

    displayChapters.forEach(chapter => {

      const chapterDiv = document.createElement("div");

      chapterDiv.style.margin = "12px 0 12px 4px";

      chapterDiv.style.borderLeft = "1px solid rgba(255,255,255,0.04)";

      chapterDiv.style.paddingLeft = "8px";

      

      // Calculate chapter progress

      const totalChTopics = chapter.topics.length;

      let completedChTopics = 0;

      chapter.topics.forEach(t => {

        if (STATE.syllabusProgress[t.id] === 'completed') {

          completedChTopics++;

        }

      });

      

      chapterDiv.innerHTML = `

        <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.75rem; color:var(--text-muted); font-weight:600; text-transform:uppercase; margin-left:12px; margin-bottom:6px; gap:8px;">

          <span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; flex:1;" title="${chapter.title}">${chapter.title}</span>

          <span style="font-family:var(--font-mono); font-size:0.7rem; flex-shrink:0;">${completedChTopics}/${totalChTopics}</span>

        </div>

      `;

      

      chapter.topics.forEach(topic => {

        const topicLink = document.createElement("div");

        const isTopicCompleted = STATE.syllabusProgress[topic.id] === 'completed';

        const isTopicActive = selectedTopicId === topic.id;

        

        // Get exams list and build dots

        const exams = getTopicExams(topic.id, subjectId);

        const examColors = {

          'NDA': '#ef4444',

          'CDS': '#87a96b',

          'AFCAT': '#38bdf8'

        };

        const examDots = exams.map(exam => `

          <span style="display:inline-block; width:6px; height:6px; border-radius:50%; background:${examColors[exam] || '#ccc'}; flex-shrink: 0;" title="${exam}"></span>

        `).join('');

        

        topicLink.className = `topic-link ${isTopicActive ? 'active' : ''}`;

        topicLink.innerHTML = `

          <div style="display:flex; align-items:center; gap:8px; width:100%; justify-content:space-between;">

            <div style="display:flex; align-items:center; gap:8px; overflow:hidden;">

              <span class="topic-dot ${isTopicCompleted ? 'completed' : ''}"></span>

              <div style="display:flex; align-items:center; gap:3px; flex-shrink:0;">

                ${examDots}

              </div>

              <span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${topic.title}</span>

            </div>

            ${isTopicCompleted ? '<span style="font-size:0.75rem;"></span>' : ''}

          </div>

        `;

        

        topicLink.addEventListener("click", (e) => {

          e.preventDefault();

          const targetHash = `notes/${subjectId}/${chapter.id}/${topic.id}`;

          if (window.location.hash === '#' + targetHash) {

            if (typeof window.handleRoute === 'function') window.handleRoute();

          } else {

            window.location.hash = targetHash;

          }

        });

        chapterDiv.appendChild(topicLink);

      });

      content.appendChild(chapterDiv);

    });

    

    // In drill-down mode, chapters should be open by default

    if (Object.keys(NOTES_DATABASE).length === 1 || currentSubjectFilter !== 'all') {

      header.classList.add("active");

      accordionGroup.classList.add("open");

      setTimeout(() => {

        if (header.classList.contains("active")) {

          content.style.maxHeight = Math.max(content.scrollHeight, 5000) + "px";

        }

      }, 50);

    }

    

    header.addEventListener("click", () => {

      const isActive = header.classList.toggle("active");

      accordionGroup.classList.toggle("open", isActive);

      if (isActive) {

        content.style.maxHeight = Math.max(content.scrollHeight, 5000) + "px";

      } else {

        content.style.maxHeight = "0px";

      }

    });

    

    accordionGroup.appendChild(header);

    accordionGroup.appendChild(content);

    

    accordionList.appendChild(accordionGroup);

  }

}



document.querySelectorAll('[data-subject-filter]').forEach(btn => {

  btn.addEventListener("click", () => {

    document.querySelectorAll('[data-subject-filter]').forEach(b => b.classList.remove("active"));

    btn.classList.add("active");

    currentSubjectFilter = btn.getAttribute("data-subject-filter");

    renderNotesBrowser();

  });

});







function renderTopicView(subjectId, chapterId, topicId) {

  selectedSubjectId = subjectId;

  selectedChapterId = chapterId;

  selectedTopicId = topicId;

  

  const viewerPane = document.getElementById("deck-viewer-pane");

  const subject = NOTES_DATABASE ? NOTES_DATABASE[subjectId] : null;
  if (!subject) { console.error('[TAC] NOTES_DATABASE missing subject:', subjectId); return; }

  let chapter = subject.chapters.find(c => c.id === chapterId);
  if (!chapter) {
    console.warn('[TAC] Chapter not found:', chapterId, 'Falling back to first chapter.');
    chapter = subject.chapters[0];
  }
  if (!chapter) return;

  let topic = chapter.topics.find(t => t.id === topicId);
  if (!topic) {
    topic = chapter.topics[0];
  }
  if (!topic) return;

  chapterId = chapter.id;
  topicId = topic.id;
  selectedChapterId = chapterId;
  selectedTopicId = topicId;

  

  const isCompleted = STATE.syllabusProgress[topic.id] === 'completed';

  const isFormulaSaved = STATE.readFormulasList.includes(topic.id);

  

  // Get prev and next topics

  const topicsList = getFilteredTopicsList();

  const currentIdx = topicsList.findIndex(t => t.topicId === topicId);

  const prevTopic = currentIdx > 0 ? topicsList[currentIdx - 1] : null;

  const nextTopic = currentIdx < topicsList.length - 1 ? topicsList[currentIdx + 1] : null;

  

  // Render Breadcrumbs

  const weightageText = (typeof generateWeightageText === 'function') ? generateWeightageText(subject, chapter) : (chapter.weightage || 'High-Yield');

  const breadcrumbs = `

    <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px; flex-wrap: wrap;">

      <span style="color: var(--text-muted); font-size: 0.85rem; font-family: var(--font-sans); display: flex; align-items: center; gap: 6px;">

        <span style="color: var(--text-secondary);">${subject.title}</span>

        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="opacity:0.5"><path d="m9 18 6-6-6-6"/></svg>

        <span style="color: var(--text-secondary);">${chapter.title}</span>

      </span>

      <span style="margin: 0 4px; color: var(--border);">|</span>

      <span style="font-size: 0.75rem; font-family: var(--font-mono); font-weight: 700; color: var(--accent); border: 1px solid rgba(34, 197, 94, 0.3); padding: 4px 8px; border-radius: 6px; background: rgba(34, 197, 94, 0.08); text-transform: uppercase; white-space: nowrap; flex-shrink: 0;">

        Weightage: ${weightageText}

      </span>

    </div>

  `;

  

  const subjectKey = subjectId;

  const chapterDiagramId = `${subjectKey}__${(chapter.id || chapter.title.replace(/[^a-z0-9]/gi, '-').toLowerCase())}`;

  const chapterDiagramHtml = (typeof window.DIAGRAMS_DB !== 'undefined' && window.DIAGRAMS_DB[chapterDiagramId])
    ? `<div style="margin-top: 32px; padding-top: 24px; border-top: 1px solid rgba(255,255,255,0.08);">

        <div style="color: var(--text-muted); font-size: 0.75rem; font-family: var(--font-mono); margin-bottom: 14px; letter-spacing: 1px; text-transform: uppercase; display: flex; align-items: center; gap: 8px;">

          <svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='#4ade80' stroke-width='2'><rect x='3' y='3' width='18' height='18' rx='2'/><path d='M3 9h18M9 21V9'/></svg>

          Chapter Visual Reference

        </div>

        ${DIAGRAMS_DB[chapterDiagramId]}

      </div>`

    : '';

  let chapterImagesHtml = '';
  if (typeof window.DIAGRAM_MAPPINGS !== 'undefined') {
      const images = window.DIAGRAM_MAPPINGS.filter(m => m.mapped_chapter_id === chapterId);
      if (images.length > 0) {
          chapterImagesHtml = `<div style="margin-top: 32px; padding-top: 24px; border-top: 1px solid rgba(255,255,255,0.08);">
            <div style="color: var(--text-muted); font-size: 0.75rem; font-family: var(--font-mono); margin-bottom: 14px; letter-spacing: 1px; text-transform: uppercase; display: flex; align-items: center; gap: 8px;">
              <svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='#4ade80' stroke-width='2'><rect x='3' y='3' width='18' height='18' rx='2'/><circle cx='8.5' cy='8.5' r='1.5'/><polyline points='21 15 16 10 5 21'/></svg>
              Related Subject Diagrams
            </div>
            <div style="display: flex; flex-direction: column; gap: 24px;">
              ${images.map(img => `
                <div style="background: rgba(0,0,0,0.2); padding: 12px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.05);">
                  <img src="${img.image_path}" alt="Diagram" style="max-width: 100%; border-radius: 4px; display: block; margin: 0 auto;">
                  ${img.reasoning ? `<div style="margin-top: 12px; font-size: 0.8rem; color: var(--text-secondary); line-height: 1.4;">${img.reasoning}</div>` : ''}
                </div>
              `).join('')}
            </div>
          </div>`;
      }
  }

    const tabsHtml = '';

  let tabContentHtml = `
    <div class="tab-pane-content fade-in" style="height: 100%;">
      <div id="dynamic-notes-container" class="notes-text scroll-y" style="height: 100%; padding-bottom: 30px; box-sizing: border-box; overflow-y: auto;">
        
        <div id="markdown-injection-point">
                  ${topicId === 'all-equipment' ? '<div id="armed-forces-equipment-container"></div>' : (() => {
            let content = '';
            let visualInjection = '';
            if (topic.notes && topic.notes.includes('visual-summary')) {
               const match = topic.notes.match(/(<div class="visual-summary[^>]*>[\s\S]*?<\/div>)/i);
               if (match) {
                 visualInjection = match[1] + '\n\n';
               }
            }
  
            const expandedHtml = lookupExpandedNotes(topic.id, chapter.id);
  
            if (expandedHtml) {
              const bodyMatch = expandedHtml.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
              content = bodyMatch ? bodyMatch[1] : expandedHtml;
              // Remove any corrupted or unstyled h1/h2 at the beginning
              content = content.replace(/^\s*<h[1-2][^>]*>.*?<\/h[1-2]>/i, '').trim();
            } else {
              let rawNotes = topic.notes || '';
              if (visualInjection) {
                rawNotes = rawNotes.replace(/(<!-- VISUAL INJECTION -->\s*)?<div class="visual-summary[^>]*>[\s\S]*?<\/div>/i, '').trim();
              }
              const isHtmlNotes = rawNotes.trim().startsWith('<') || /<(h[1-6]|ul|ol|li|p|div|table|section)\b/.test(rawNotes);
              content = isHtmlNotes ? rawNotes : (typeof marked !== 'undefined' ? marked.parse(rawNotes) : rawNotes);
            }
  
            content = `<h2 style="color: var(--accent); margin-bottom: 20px; padding-bottom: 10px; border-bottom: 1px solid var(--border);">${topic.title}</h2>\n` + visualInjection + content;
            
            // Inject upgraded notes fields if present
            const upgradedFields = ['quickSummary', 'upscHighlights', 'detailedAnalysis', 'backgroundContext', 'recentDevelopments', 'examRelevance'];
            let upgradeHtml = '';
            for (const field of upgradedFields) {
              if (topic[field] && Array.isArray(topic[field])) {
                  upgradeHtml += `<div class="msc-checkpoint" style="margin-top: 24px;">
                    <div class="msc-title">📚 ${field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</div>
                    <ul style="padding-left: 20px; font-size: 0.95rem; color: var(--text-secondary);">
                      ${topic[field].map(item => `<li style="margin-bottom: 8px;">${item}</li>`).join('')}
                    </ul>
                  </div>`;
              } else if (topic[field] && typeof topic[field] === 'string') {
                  upgradeHtml += `<div class="msc-checkpoint" style="margin-top: 24px;">
                    <div class="msc-title">📚 ${field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</div>
                    <div style="font-size: 0.95rem; color: var(--text-secondary); line-height: 1.6;">${typeof marked !== 'undefined' ? marked.parse(topic[field]) : topic[field]}</div>
                  </div>`;
              }
            }
            content += upgradeHtml;  
            return `<div class="expanded-notes-content">${parseWikiLinks(content)}</div>`;
          })()}
        </div>

        ${chapterDiagramHtml}
        ${chapterImagesHtml}

        ${(() => {
          if (typeof window.GEOGRAPHY_VISUALS_DB === 'undefined') return '';
          const tTitle = topic.title.toLowerCase();
          const visuals = window.GEOGRAPHY_VISUALS_DB.filter(v => v.topic && v.topic.toLowerCase() === tTitle || (v.chapter && v.chapter.toLowerCase() === chapter.title.toLowerCase()));
          if (visuals.length === 0) return '';
          let html = '<div class="geography-visuals-container" style="margin-top: 24px; padding-top: 16px; border-top: 1px solid rgba(255,255,255,0.1);">';
          html += '<div style="color: #60a5fa; font-size: 0.8rem; font-family: var(--font-mono); margin-bottom: 12px; letter-spacing: 1px; text-transform: uppercase;">[ GEOGRAPHY VISUALS ]</div>';
          visuals.forEach(vis => {
            html += '<div class="visual-card" style="background: rgba(0,0,0,0.2); padding: 12px; border-radius: 8px; margin-bottom: 16px; border: 1px solid rgba(255,255,255,0.05);">';
            html += '<h4 style="margin: 0 0 8px 0; color: #e2e8f0; font-size: 0.95rem;">' + vis.title + '</h4>';
            if (vis.description) {
              html += '<p style="font-size: 0.8rem; color: #94a3b8; margin-bottom: 12px;">' + vis.description + '</p>';
            }
            if (vis.format === 'Mermaid' && vis.mermaidCode) {
              html += '<pre class="mermaid" style="background: transparent;">' + vis.mermaidCode + '</pre>';
            } else if (vis.format === 'RealMap' && vis.imgPath) {
              html += '<img src="assets/geography' + vis.imgPath + '" alt="' + vis.title + '" style="width:100%; border-radius: 6px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">';
            }
            html += '</div>';
          });
          html += '</div>';
          setTimeout(() => {
            if (window.mermaid) {
              mermaid.init(undefined, document.querySelectorAll('.mermaid'));
            }
          }, 100);
          return html;
        })()}

        ${(() => {
          if (!topic.mindmap) return '';
          let branchesHtml = '';
          let mmdCode = `mindmap\n  root((${topic.mindmap.root.replace(/[\(\)\[\]\{\}\"\n]/g, ' ')}))\n`;
          topic.mindmap.branches.forEach(branch => {
            mmdCode += `    ${branch.title.replace(/[\(\)\[\]\{\}\"\n]/g, ' ')}\n`;
            if (branch.subnodes) {
              branch.subnodes.forEach(sub => {
                mmdCode += `      ::icon(fas fa-check)\n`;
                mmdCode += `      ${sub.replace(/[\(\)\[\]\{\}\"\n]/g, ' ')}\\n`;
              });
            }
          });
          
          topic.mindmap.branches.forEach(branch => {
            let subnodesHtml = '';
            branch.subnodes.forEach(sub => {
              const cleanSub = sub.replace(/'/g, "\\'");
              subnodesHtml += `<div class="mindmap-subnode" onclick="triggerDoubtExplain('${cleanSub}')" style="cursor: pointer; padding: 8px 16px; margin: 4px; background: rgba(255,255,255,0.03); border: 1px solid var(--border); border-radius: 6px; transition: all 0.2s ease; display: inline-block; color: var(--text-primary); font-size: 0.82rem; font-weight: 500;" onmouseover="this.style.background='rgba(34, 197, 94, 0.1)'; this.style.borderColor='var(--accent)'; this.style.transform='scale(1.02)'" onmouseout="this.style.background='rgba(255,255,255,0.03)'; this.style.borderColor='var(--border)'; this.style.transform='scale(1)'">${sub}</div>`;
            });
            const cleanBranch = branch.title.replace(/'/g, "\\'");
            branchesHtml += `
              <div class="mindmap-branch" style="display: flex; flex-direction: column; align-items: center; border: 1px dashed rgba(255,255,255,0.08); border-radius: 12px; padding: 12px; background: rgba(0,0,0,0.15); min-width: 180px;">
                <div class="mindmap-node" onclick="triggerDoubtExplain('${cleanBranch}')" style="cursor: pointer; padding: 10px 20px; background: linear-gradient(135deg, rgba(37, 99, 235, 0.2) 0%, rgba(34, 197, 94, 0.1) 100%); border: 1px solid rgba(37, 99, 235, 0.4); border-radius: 8px; font-weight: 700; font-family: var(--font-logo); font-size: 0.9rem; text-align: center; color: #fff; width: 100%; box-shadow: 0 4px 12px rgba(0,0,0,0.15); transition: all 0.2s ease;" onmouseover="this.style.boxShadow='0 0 15px rgba(37,99,235,0.3)'; this.style.transform='scale(1.03)';" onmouseout="this.style.boxShadow='none'; this.style.transform='scale(1)';">${branch.title}</div>
                <div class="mindmap-subnodes" style="display: flex; flex-direction: column; gap: 6px; width: 100%; margin-top: 10px;">
                  ${subnodesHtml}
                </div>
              </div>
            `;
          });
          
          const cleanRoot = topic.mindmap.root.replace(/'/g, "\\'");
          return `
            <div style="margin-top: 32px; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 24px;">
              <div style="color: #4ade80; font-size: 0.85rem; font-family: var(--font-mono); margin-bottom: 16px; letter-spacing: 1px; text-transform: uppercase; font-weight: bold;">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: middle; margin-right: 4px;"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
                Topic Mind Map
              </div>
              <div class="mindmap-tree scroll-x" style="padding: 24px; overflow-y: auto; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: 24px;">
                <div style="width: 100%; display: flex; justify-content: center; margin-bottom: 20px; background: rgba(0,0,0,0.4); padding: 20px; border-radius: 12px; border: 1px dashed var(--accent); box-shadow: 0 4px 20px rgba(0,0,0,0.5) inset;">
                  <div class="mermaid" style="max-width: 100%; overflow-x: auto; text-align: center;">
                    ${mmdCode}
                  </div>
                </div>
                <div class="mindmap-root" onclick="triggerDoubtExplain('${cleanRoot}')" style="cursor: pointer; padding: 14px 28px; background: linear-gradient(135deg, var(--accent-dark) 0%, var(--accent) 100%); border-radius: 12px; font-weight: 800; font-family: var(--font-logo); font-size: 1.15rem; color: var(--bg-primary); text-shadow: 0 1px 2px rgba(0,0,0,0.2); box-shadow: 0 0 20px rgba(34, 197, 94, 0.35); text-align: center; transition: all 0.3s ease; letter-spacing: 0.5px;" onmouseover="this.style.transform='scale(1.05)'; this.style.boxShadow='0 0 28px rgba(34, 197, 94, 0.55)';" onmouseout="this.style.transform='scale(1)'; this.style.boxShadow='0 0 20px rgba(34, 197, 94, 0.35)';">${topic.mindmap.root}</div>
                <div style="width: 2px; height: 20px; background: linear-gradient(to bottom, var(--accent), rgba(255,255,255,0.1));"></div>
                <div class="mindmap-branches" style="display: flex; flex-wrap: wrap; justify-content: center; gap: 20px; width: 100%;">
                  ${branchesHtml}
                </div>
              </div>
              <div style="font-size: 0.72rem; color: var(--text-muted); text-align: center; font-family: var(--font-mono); margin-top: 8px; letter-spacing: 0.5px;">* CLICK ANY NODE IN THE GRAPH TO ASK GURU DRONACHARYA DIRECTLY *</div>
            </div>
          `;
        })()}

      </div>
    </div>
  `;

  

  // Complete action toggle button

  const completeToggleBtn = `

    <button class="tactical-toggle-btn ${isCompleted ? 'completed' : ''}" onclick="toggleSyllabusTopicStatus('${topic.id}', this)">

      <span class="toggle-dot"></span>

      <span class="toggle-text">${isCompleted ? 'Completed' : 'TAC Mark Complete'}</span>

    </button>

  `;

  

  //Lecture Mode button

  const lectureModeBtn = `

    <button class="lecture-mode-btn" onclick="launchLectureMode('${subjectId}', '${chapterId}', '${topicId}')" style="background: rgba(34, 197, 94, 0.1); border: 1px solid rgba(34, 197, 94, 0.3); color: #4ade80; padding: 6px 12px; border-radius: 6px; font-weight: 500; cursor: pointer; display: flex; align-items: center; gap: 6px;" title="Watch this topic as an animated lecture with narration">

      Lecture (Beta)

    </button>

  `;



  // Navigation footer

  const navFooterHtml = `

    <div class="topic-navigation-footer">

      ${prevTopic ? `

        <button class="nav-arrow-btn" onclick="navigateToTopic('${prevTopic.subjectId}', '${prevTopic.chapterId}', '${prevTopic.topicId}')">

          Previous: ${prevTopic.title}

        </button>

      ` : '<div style="flex:1;"></div>'}

      ${nextTopic ? `

        <button class="nav-arrow-btn next" onclick="navigateToTopic('${nextTopic.subjectId}', '${nextTopic.chapterId}', '${nextTopic.topicId}')">

          Next: ${nextTopic.title}

        </button>

      ` : '<div style="flex:1;"></div>'}

    </div>

  `;

  

  viewerPane.innerHTML = `

    <div class="topic-viewer-card panel ${distractionFreeMode ? 'fullscreen-mode' : ''}">

      <div class="topic-viewer-header" style="flex-wrap: wrap; gap: 12px;">

        <div style="display:flex; flex-direction:column; gap:4px; flex: 1; min-width: 0;">

          ${breadcrumbs}

          <h2 style="font-family:var(--font-logo); font-size:1.4rem; letter-spacing:0.5px; color:#fff; text-shadow:0 0 10px rgba(255,255,255,0.05); line-height: 1.3; margin: 0;">${topic.title}</h2>

        </div>

        <div style="display:flex; align-items:center; gap:8px; flex-wrap: wrap;">

          ${lectureModeBtn}

          ${completeToggleBtn}

        </div>

      </div>

      

      ${tabsHtml}

      

      <div class="topic-tab-body" id="topic-tab-body-container">

        ${tabContentHtml}

      </div>

      

      <div id="ai-holistic-dashboard"></div>



      ${navFooterHtml}

    </div>

  `;



  // Initialize Holistic Learning AI Dashboard if engine is loaded

  if (typeof HolisticLearningEngine !== 'undefined') {

    const dashboardContainer = document.getElementById('ai-holistic-dashboard');

    const topicContentStr = lookupExpandedNotes(topic.id) || topic.notes;

    HolisticLearningEngine.analyzeTopic(topic.id, topic.title, topicContentStr, dashboardContainer);

  }



  // Initialize Smart Concept Explorer (bind clicks to content)

  if (typeof SmartConceptExplorer !== 'undefined') {

    setTimeout(() => {

       const contentContainer = document.getElementById('topic-tab-body-container');

       if (contentContainer) {
         if (typeof SmartConceptExplorer.attachListeners === 'function') {
           SmartConceptExplorer.attachListeners(contentContainer);
         } else if (typeof SmartConceptExplorer.bindContent === 'function') {
           SmartConceptExplorer.bindContent(contentContainer);
         }
       }

    }, 200);

  }



  if (activeNotesTab === 'notes') {

    const injPoint = document.getElementById('markdown-injection-point');

    if (injPoint) {

       fetch(`evolved_notes/${subjectId}/${topicId}.md`)

         .then(res => { if(res.ok) return res.text(); throw new Error('Not found locally'); })

         .then(mdText => {

            if(typeof marked !== 'undefined') {

               injPoint.innerHTML = typeof window.parseWikiLinks === 'function' ? window.parseWikiLinks(mdText) : marked.parse(mdText);

               if(typeof window.MathJax !== 'undefined' && window.MathJax.typesetPromise) {

                 window.MathJax.typesetPromise();

               }

            }

         })

         .catch(e => {});

    }

  }



  // Knowledge Evolution Engine - Progressive Enhancement

  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

  if (isLocalhost && activeNotesTab === 'notes' && topic.type !== 'intelligence') {

    const mdUrl = `evolved_notes/${subjectId}/${topic.id}.md`;

    

    // Inject subject images dynamically based on mapping

    window.currentMapsHtml = '';

    if (window.SUBJECT_IMAGES && window.SUBJECT_IMAGES[subjectId]) {

       const imgs = window.SUBJECT_IMAGES[subjectId];

       // Only show up to 3 images to avoid massive walls of images, 

       // randomly picked or just the first few

       const displayImgs = imgs.slice(0, 3);

       window.currentMapsHtml = `<div style="display: flex; gap: 10px; overflow-x: auto; margin-bottom: 20px; padding-bottom: 10px;">` + 

         displayImgs.map(src => `<img src="${src}" style="max-height: 250px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.1);">`).join('') +

         `</div>`;

    }

      

    const hasExpandedNotes = !!lookupExpandedNotes(topic.id);
    
    if (!hasExpandedNotes) {
      fetch(mdUrl, { method: 'HEAD' })
        .then(res => { if (res.ok) return fetch(mdUrl).then(r => r.text()); return null; })
        .then(mdContent => {
          if (mdContent) {
            const notesContainer = document.getElementById('dynamic-notes-container');
            if (notesContainer && window.marked) {
              const html = typeof parseWikiLinks === 'function' ? parseWikiLinks(mdContent) : marked.parse(mdContent);
              notesContainer.innerHTML = (window.currentMapsHtml || '') + html;
              if (window.mermaid) mermaid.init(undefined, document.querySelectorAll('.mermaid'));
            }
          }
        })
        .catch(e => console.log('No evolved notes found or error fetching:', e));
    }

  }



  // Re-typeset MathJax after injecting new content

  if (window.MathJax && window.MathJax.typesetPromise) {

    window.MathJax.typesetPromise([viewerPane]).catch(function(err) {

      console.warn('MathJax typeset error:', err);

    });

  }



  // Initialize Mermaid diagrams for newly injected content

  setTimeout(() => {

    try {

      if (window.mermaid) {

        const mermaidNodes = Array.from(viewerPane.querySelectorAll('.mermaid:not([data-processed])'));

        if (mermaidNodes.length > 0) {

          if (typeof window.mermaid.run === 'function') {

            window.mermaid.run({ nodes: mermaidNodes });

          } else if (typeof window.mermaid.init === 'function') {

            window.mermaid.init(undefined, mermaidNodes);

          }

        }

        const alreadyProcessed = Array.from(viewerPane.querySelectorAll('.mermaid[data-processed]'));

        if (alreadyProcessed.length > 0) {

          alreadyProcessed.forEach(el => el.removeAttribute('data-processed'));

          if (typeof window.mermaid.run === 'function') {

            window.mermaid.run({ nodes: alreadyProcessed });

          } else if (typeof window.mermaid.init === 'function') {

            window.mermaid.init(undefined, alreadyProcessed);

          }

        }

      }

    } catch(e) { console.warn('Mermaid render error:', e); }

  }, 150);



  // Initialize dynamic vocabulary search vault if synonyms/antonyms topic is active

  if (topicId === 'synonyms-antonyms-detailed' && activeNotesTab === 'notes') {

    setTimeout(() => {

      if (typeof window.initVocabVault === 'function') {

        window.initVocabVault();

      }

    }, 100);

  }



  // Initialize equipment DB renderer if equipment topic is active

  if (topicId === 'all-equipment' && activeNotesTab === 'notes') {

    setTimeout(() => {

      if (typeof window.renderEquipmentDB === 'function') {

        window.renderEquipmentDB();

      }

    }, 100);

  }

}



function setNotesTab(tab) {

  activeNotesTab = tab;

  if (selectedSubjectId && selectedChapterId && selectedTopicId) {

    renderTopicView(selectedSubjectId, selectedChapterId, selectedTopicId);

  }

}



function navigateToTopic(subjectId, chapterId, topicId) {

  selectedSubjectId = subjectId;

  selectedChapterId = chapterId;

  selectedTopicId = topicId;

  

  const subject = NOTES_DATABASE[subjectId];

  const chapter = subject.chapters.find(c => c.id === chapterId);

  const topic = chapter.topics.find(t => t.id === topicId);

  if (activeNotesTab === 'mindmap' && (!topic || !topic.mindmap)) {

    activeNotesTab = 'notes';

  }

  

  renderTopicView(subjectId, chapterId, topicId);

  renderNotesBrowser();

}





function toggleSyllabusTopicStatus(topicId, button) {

  const currentStatus = STATE.syllabusProgress[topicId];

  if (currentStatus === 'completed') {

    STATE.syllabusProgress[topicId] = 'in-progress';

  } else {

    STATE.syllabusProgress[topicId] = 'completed';

  }

  saveState();

  

  if (selectedSubjectId && selectedChapterId && selectedTopicId === topicId) {

    renderTopicView(selectedSubjectId, selectedChapterId, topicId);

  }

  renderNotesBrowser();

}



function toggleFormulaReadStatus(topicId, button) {

  const index = STATE.readFormulasList.indexOf(topicId);

  if (index > -1) {

    STATE.readFormulasList.splice(index, 1);

    STATE.readFormulasCount = Math.max(0, STATE.readFormulasCount - 1);

  } else {

    STATE.readFormulasList.push(topicId);

    STATE.readFormulasCount++;

  }

  saveState();

  

  if (selectedSubjectId && selectedChapterId && selectedTopicId === topicId) {

    renderTopicView(selectedSubjectId, selectedChapterId, topicId);

  }

}



// 9. CURRENT AFFAIRS (CA) SCREEN MODULE

// ==========================================



const CA_CYCLES_CONFIG = {
  AFCAT: {
    label: "AFCAT",
    months: ["August 2026", "September 2026", "October 2026", "November 2026", "December 2026", "January 2027"],
    shortLabel: "AUG '26\n-\nJAN '27",
    examDate: new Date("2027-01-31T00:00:00")
  },
  NDA_CDS: {
    label: "NDA / CDS",
    months: ["September 2026", "October 2026", "November 2026", "December 2026", "January 2027", "February 2027", "March 2027", "April 2027"],
    shortLabel: "SEP '26\n-\nAPR '27",
    examDate: new Date("2027-04-11T00:00:00")
  }
};



let activeCaCycle = localStorage.getItem('activeCaCycle');

if (!activeCaCycle || !CA_CYCLES_CONFIG[activeCaCycle]) {

  const now = new Date();

  if (now <= CA_CYCLES_CONFIG.AFCAT.examDate && now <= CA_CYCLES_CONFIG.NDA_CDS.examDate) {

    activeCaCycle = CA_CYCLES_CONFIG.AFCAT.examDate < CA_CYCLES_CONFIG.NDA_CDS.examDate ? 'AFCAT' : 'NDA_CDS';

  } else if (now <= CA_CYCLES_CONFIG.AFCAT.examDate) {

    activeCaCycle = 'AFCAT';

  } else if (now <= CA_CYCLES_CONFIG.NDA_CDS.examDate) {

    activeCaCycle = 'NDA_CDS';

  } else {

    activeCaCycle = 'AFCAT'; // Default fallback

  }

  localStorage.setItem('activeCaCycle', activeCaCycle);

}



/**

 * Returns the current exam cycle bounds based on CA_CYCLES_CONFIG and activeCaCycle.

 */

function getExamCycleBounds() {
  const config = CA_CYCLES_CONFIG[activeCaCycle];
  return { 
    cycleLabel: config.shortLabel.replace(/\n/g, ' '), 
    months: config.months
  };
}

window.getExamCycleBounds = getExamCycleBounds;



let activeCaMonth = ""; // Will be auto-selected based on active cycle
let activeCaPrimaryField = "ALL";

const CA_PRIMARY_FIELDS = [
  { name: 'Defence & Security',      color: '#dc2626' },
  { name: 'International Relations', color: '#7c3aed' },
  { name: 'Polity & Governance',     color: '#4f46e5' },
  { name: 'Economy & Finance',       color: '#0891b2' },
  { name: 'Science & Technology',    color: '#d97706' },
  { name: 'Environment & Ecology',   color: '#059669' },
  { name: 'Social Issues & Schemes', color: '#db2777' },
  { name: 'History, Art & Culture',  color: '#92400e' },
  { name: 'Geography & Disasters',   color: '#0369a1' },
  { name: 'Awards & Appointments',   color: '#6d28d9' },
  { name: 'Sports',                  color: '#0d9488' },
  { name: 'Important Days & Themes', color: '#ec4899' }
];

const CA_PRIMARY_FIELD_MAP = Object.fromEntries(CA_PRIMARY_FIELDS.map(f => [f.name, f]));

function resolveCaPrimaryTopic(item) {
  const rawTopic = (item && item.topic ? String(item.topic) : 'Polity & Governance')
    .replace(/^[🔴🟠🟢\s]*(MUST KNOW|IMPORTANT|GOOD TO KNOW)\s*\|\s*/i, '')
    .trim();
  const text = (item && (item.text || item.summary) ? String(item.text || item.summary) : '').toLowerCase();

  let primary = rawTopic;
  if (!CA_PRIMARY_FIELD_MAP[primary]) {
    const t = rawTopic.toLowerCase();
    if (t.startsWith('important days') || t.startsWith('international day') || t.startsWith('national education day') || t.includes('important days')) {
      primary = 'Important Days & Themes';
    } else if (t.includes('disaster') && (text.includes('cyclone') || text.includes('imd') || text.includes('flood') || text.includes('earthquake') || text.includes('landfall'))) {
      primary = 'Geography & Disasters';
    } else if (/^(defence|military|armed forces|naval|coastal defence|bilateral military|bilateral maritime|bilateral diving|trilateral naval|tri-service|air force|missile|weapons|weapon |border |aerospace & defence|indian coast guard|joint exercises|survey vessel|international maritime festival|nuclear triad|national security|internal security|submarine)/i.test(t) ||
      /military exercise|ins |asw |f414|su-30|scramjet|mine counter-measure|offshore patrol|air cushion vehicle|joint commanders|squadron leader|operation him setu|mount everest|airshow|defence exhibition|strategic seminar/i.test(t) ||
      (t.includes('humanitarian aid') && text.includes('navy'))) {
      primary = 'Defence & Security';
    } else if (/^(international relations|diplomacy|foreign policy|world politics|world administration|bilateral visits|bilateral defence diplomacy|geopolitics|international summits|international peace|international security|international gk|india.?china lac)/i.test(t)) {
      primary = 'International Relations';
    } else if (/^(indian polity|polity|law & governance|governance|constitutional|important sc verdict|national legislation|national policy|national affairs|indian administration|civic governance|budget session)/i.test(t)) {
      primary = 'Polity & Governance';
    } else if (/^(economy|economic|digital economy|agriculture, economy|infrastructure & transport)/i.test(t)) {
      primary = 'Economy & Finance';
    } else if (/^(science|space|cybersecurity|scientific cooperation)/i.test(t)) {
      primary = 'Science & Technology';
    } else if (/^(environment|agriculture & environment)/i.test(t)) {
      primary = 'Environment & Ecology';
    } else if (/^(sports|international sports|domestic sports)/i.test(t)) {
      primary = 'Sports';
    } else if (/^(awards|literature awards|award$|appointments)/i.test(t) || /un peacekeeping|dag hammarskjöld/i.test(t)) {
      primary = 'Awards & Appointments';
    } else if (/^(history|art|personalities|national commemoration|national infrastructure & commemoration|national infrastructure & culture)/i.test(t)) {
      primary = 'History, Art & Culture';
    } else if (/^(geography|humanitarian aid)/i.test(t)) {
      primary = 'Geography & Disasters';
    } else if (/^(social|government scheme|important scheme|education|health|tribal welfare)/i.test(t)) {
      primary = 'Social Issues & Schemes';
    } else if (/defen[cs]e|military|army|navy|naval|air force|missile|drdo|border|security|exercise/i.test(t)) {
      primary = 'Defence & Security';
    } else if (/international|diploma|foreign|bilateral|summit|geopolitic|quad|brics|asean/i.test(t)) {
      primary = 'International Relations';
    } else if (/polity|govern|constitution|judiciar|supreme court|parliament|law|legislation/i.test(t)) {
      primary = 'Polity & Governance';
    } else if (/econom|financ|rbi|gdp|budget|trade|fta|inflation|bank|tax|gst|market/i.test(t)) {
      primary = 'Economy & Finance';
    } else if (/science|tech|space|isro|cyber|digital|nuclear/i.test(t)) {
      primary = 'Science & Technology';
    } else if (/environ|ecolog|climat|wildlif|biodivers|solar|renewable|cop\d/i.test(t)) {
      primary = 'Environment & Ecology';
    } else if (/scheme|social|welfare|education|health|tribal|women|poverty|skill/i.test(t)) {
      primary = 'Social Issues & Schemes';
    } else if (/histor|cultur|heritage|monument|festival|museum/i.test(t)) {
      primary = 'History, Art & Culture';
    } else if (/geograph|disaster|cyclone|flood|earthquake|river|monsoon/i.test(t)) {
      primary = 'Geography & Disasters';
    } else if (/award|honour|prize|medal|padma|nobel|appoint/i.test(t)) {
      primary = 'Awards & Appointments';
    } else if (/sport|olympic|cricket|hockey|chess|athletic|commonwealth|fifa/i.test(t)) {
      primary = 'Sports';
    } else {
      primary = 'Polity & Governance';
    }
  }

  const subtopic = (item && item.subtopic)
    ? String(item.subtopic).trim()
    : (rawTopic && rawTopic.toLowerCase() !== primary.toLowerCase() ? rawTopic : '');

  return {
    primary,
    subtopic: subtopic && subtopic.toLowerCase() !== primary.toLowerCase() ? subtopic : '',
    color: (CA_PRIMARY_FIELD_MAP[primary] && CA_PRIMARY_FIELD_MAP[primary].color) || '#64748b'
  };
}

window.setCaPrimaryField = function(field) {
  if (!field || field === 'ALL') {
    activeCaPrimaryField = 'ALL';
  } else {
    activeCaPrimaryField = activeCaPrimaryField === field ? 'ALL' : field;
  }
  renderCurrentMonthAffairs();
};





let isFetchingDailyNews = false;

let hasFetchedDailyNews = false;

let lastFetchedNewsDate = '';

let fetchStartTime = 0;



function fetchDailyCurrentAffairs() {

  // Reset daily so we re-fetch new news each day

  const todayStr = new Date().toISOString().split('T')[0];

  if (lastFetchedNewsDate !== todayStr) {

    hasFetchedDailyNews = false;

    lastFetchedNewsDate = todayStr;

  }

  

  // Auto-reset if a previous fetch got stuck for more than 90 seconds

  if (isFetchingDailyNews && Date.now() - fetchStartTime > 90000) {

    console.warn('[CA] Fetch timeout — resetting flags and retrying...');

    isFetchingDailyNews = false;

  }

  if (isFetchingDailyNews || hasFetchedDailyNews) return;

  isFetchingDailyNews = true;

  fetchStartTime = Date.now();

  

  // Non-blocking: the offline CURRENT_AFFAIRS_DB is rendered immediately by
  // renderCurrentAffairsHub(); live AI items are merged in if/when they arrive.
  const caAbort = (typeof AbortController !== 'undefined') ? new AbortController() : null;
  const caTimeout = setTimeout(() => { if (caAbort) caAbort.abort(); }, 20000);

  fetch('/api/daily-current-affairs', caAbort ? { signal: caAbort.signal } : {})

    .then(res => { clearTimeout(caTimeout); return res.json(); })

    .then(data => {

      if (Array.isArray(data) && data.length > 0) {

        const monthStr = new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' });

        

        if (!window.CURRENT_AFFAIRS_DB[monthStr]) {

          const newDb = { [monthStr]: data };

          Object.assign(newDb, window.CURRENT_AFFAIRS_DB);

          const oldKeys = Object.keys(window.CURRENT_AFFAIRS_DB);

          oldKeys.forEach(k => delete window.CURRENT_AFFAIRS_DB[k]);

          Object.assign(window.CURRENT_AFFAIRS_DB, newDb);

        } else {

          // Avoid duplicating identical entries if fetching happens again during dev

          const existingSummaries = window.CURRENT_AFFAIRS_DB[monthStr].map(i => i.summary);

          const newData = data.filter(item => !existingSummaries.includes(item.summary));

          window.CURRENT_AFFAIRS_DB[monthStr] = [...newData, ...window.CURRENT_AFFAIRS_DB[monthStr]];

        }

        

        activeCaMonth = monthStr;
        activeCaPrimaryField = "ALL";

      }

      isFetchingDailyNews = false;

      hasFetchedDailyNews = true;

      renderCurrentAffairsHub();

    })

    .catch(err => {

      clearTimeout(caTimeout);

      console.warn("[CA] Live AI feed unavailable, using offline intelligence cache:", err && err.message);

      isFetchingDailyNews = false;

      hasFetchedDailyNews = true;

    });

}



function renderCurrentAffairsHub() {

  if (!hasFetchedDailyNews && !isFetchingDailyNews) {

    fetchDailyCurrentAffairs(); // background refresh; do NOT block rendering of offline DB

  }



  const cycle = getExamCycleBounds();



  // Filter DB keys to only those within the current exam cycle

  if (!window.CURRENT_AFFAIRS_DB || typeof window.CURRENT_AFFAIRS_DB !== 'object') window.CURRENT_AFFAIRS_DB = {};

  const allKeys  = Object.keys(window.CURRENT_AFFAIRS_DB);

  const cycleKeys = allKeys.filter(k => cycle.months.includes(k));

  // If no data falls in current cycle, fall back to all keys (graceful degradation)

  const keys = cycleKeys.length > 0 ? cycleKeys : allKeys;



  // Auto-select a month: prefer current month -> first month in cycle -> fallback first key

  if (!keys.includes(activeCaMonth)) {

    const currentMonthStr = new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' });
    const hasData = (month) => window.CURRENT_AFFAIRS_DB[month] && window.CURRENT_AFFAIRS_DB[month].length > 0;

    if (keys.includes(currentMonthStr) && hasData(currentMonthStr)) {

      activeCaMonth = currentMonthStr;

    } else if (keys.length > 0) {

      const keysWithData = keys.filter(hasData);
      if (keysWithData.length > 0) {
        activeCaMonth = keysWithData[keysWithData.length - 1]; // latest month in cycle with data
      } else {
        activeCaMonth = keys[keys.length - 1];
      }

    }

  }



  const monthsList = document.getElementById("ca-month-list");

  monthsList.innerHTML = "";



  // Interactive Cycle Card selector at top of sidebar

  const cycleCard = document.createElement("div");

  cycleCard.className = "panel glow";

  cycleCard.style.cssText = "padding: 12px 4px; margin-bottom: 16px; background: rgba(34,197,94,0.08); border: 1px solid rgba(34,197,94,0.2); border-radius: 8px; text-align: center; cursor: pointer; transition: all 0.2s; user-select: none; word-break: normal;";

  

  const config = CA_CYCLES_CONFIG[activeCaCycle];

  cycleCard.innerHTML = `

    <div style="font-size: 0.65rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px; white-space: nowrap;">CURRENT CYCLE</div>

    <div style="font-size: 1.05rem; color: var(--accent); font-weight: 800; font-family: var(--font-mono); margin-bottom: 6px; white-space: nowrap;">${config.label}</div>

    <div style="font-size: 0.75rem; color: var(--text-secondary); font-family: var(--font-mono); line-height: 1.4; white-space: nowrap;">${config.shortLabel.replace(/\n/g, '<br>')}</div>

  `;

  

  cycleCard.addEventListener('click', () => {

    activeCaCycle = activeCaCycle === 'AFCAT' ? 'NDA_CDS' : 'AFCAT';

    localStorage.setItem('activeCaCycle', activeCaCycle);

    

    // reset active month and field filter to force re-evaluation in new cycle

    activeCaMonth = ""; 

    activeCaPrimaryField = "ALL";

    renderCurrentAffairsHub();

  });

  cycleCard.onmouseover = () => cycleCard.style.background = 'rgba(34,197,94,0.15)';

  cycleCard.onmouseout = () => cycleCard.style.background = 'rgba(34,197,94,0.08)';

  

  monthsList.appendChild(cycleCard);



  // Render only cycle-relevant months in sorted order

  cycle.months

    .filter(m => keys.includes(m))

    .forEach(month => {

      const item = document.createElement("div");

      item.className = `month-item ${month === activeCaMonth ? 'active' : ''}`;

      item.innerText = month;

      item.addEventListener("click", () => {

        activeCaMonth = month;

        activeCaPrimaryField = "ALL";

        renderCurrentAffairsHub();

      });

      monthsList.appendChild(item);

    });



  renderCurrentMonthAffairs();

}



function isArticleForCycle(article, cycleConfig, monthStr) {

  const text = ((article.text || '') + ' ' + (article.summary || '') + ' ' + (article.details ? JSON.stringify(article.details) : '')).toLowerCase();

  const topic = ((article.topic || '') + ' ' + (article.subtopic || '')).toLowerCase();

  const isAFCAT = cycleConfig === 'AFCAT';

  const isNDACDS = cycleConfig === 'NDA_CDS';



  const isAirForce = topic.includes('air force') || topic.includes('iaf') || topic.includes('aviation');

  const isArmyNaval = topic.includes('army') || topic.includes('navy') || topic.includes('naval') || topic.includes('military');



  let day = -1;

  if (monthStr.includes('April')) {

    const m = text.match(/\b([1-9]|[1-2][0-9]|3[0-1])\s*(?:th|st|nd|rd)?\s+april\b/) || text.match(/\bapril\s+([1-9]|[1-2][0-9]|3[0-1])\b/);

    if (m) day = parseInt(m[1]);

    

    if (day !== -1) {

      if (day <= 12) {

        if (isAFCAT) return true;

        if (isNDACDS && isArmyNaval && !isAirForce) return true;

        return false;

      } else {

        if (isNDACDS) return true;

        if (isAFCAT && isAirForce) return true;

        return false;

      }

    }

  } else if (monthStr.includes('August')) {

    const m = text.match(/\b([1-9]|[1-2][0-9]|3[0-1])\s*(?:th|st|nd|rd)?\s+august\b/) || text.match(/\baugust\s+([1-9]|[1-2][0-9]|3[0-1])\b/);

    if (m) day = parseInt(m[1]);

    

    if (day !== -1) {

      if (day <= 8) {

        return true;

      } else {

        if (isNDACDS) return true;

        if (isAFCAT) return false;

      }

    }

  } else if (monthStr.includes('September')) {
    // September is fully included for both AFCAT and NDA/CDS
  }

  

  return true;

}



function renderCurrentMonthAffairs() {

  const pane = document.getElementById("ca-content-pane");

  let data = window.CURRENT_AFFAIRS_DB[activeCaMonth] || [];

  

  data = data.filter(item => isArticleForCycle(item, activeCaCycle, activeCaMonth));



  if (data.length === 0) {

    pane.innerHTML = `<p style="color:var(--text-secondary); padding:20px 0;">No current affairs registered for this month.</p>`;

    return;

  }



  // Inline SVG icons (no emojis)

  const SVG_FACTS   = `<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;

  const SVG_INST    = `<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 22V9l9-7 9 7v13"/><path d="M9 22V12h6v10"/></svg>`;

  const SVG_TARGET  = `<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`;

  const SVG_QUIZ    = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`;



  function getTopicColor(topicStr, itemTopicColor) {
    if (topicStr && CA_PRIMARY_FIELD_MAP[topicStr]) return CA_PRIMARY_FIELD_MAP[topicStr].color;
    if (topicStr) return resolveCaPrimaryTopic({ topic: topicStr }).color;
    if (itemTopicColor && /^#[0-9A-Fa-f]{3,6}$/.test(itemTopicColor)) return itemTopicColor;
    return '#64748b';
  }

  // Classify every brief under its canonical primary field
  const enrichedData = data.map(item => {
    const resolved = resolveCaPrimaryTopic(item);
    return {
      item,
      primaryField: resolved.primary,
      subtopic: resolved.subtopic,
      fieldColor: resolved.color
    };
  });

  const fieldGroupsMap = new Map();
  CA_PRIMARY_FIELDS.forEach(f => fieldGroupsMap.set(f.name, []));
  enrichedData.forEach(entry => {
    if (!fieldGroupsMap.has(entry.primaryField)) {
      fieldGroupsMap.set(entry.primaryField, []);
    }
    fieldGroupsMap.get(entry.primaryField).push(entry);
  });

  const activeFieldGroups = [...fieldGroupsMap.entries()].filter(([, list]) => list.length > 0);
  if (activeCaPrimaryField !== 'ALL' && !(fieldGroupsMap.get(activeCaPrimaryField) || []).length) {
    activeCaPrimaryField = 'ALL';
  }

  const visibleGroups = activeCaPrimaryField === 'ALL'
    ? activeFieldGroups
    : activeFieldGroups.filter(([fieldName]) => fieldName === activeCaPrimaryField);

  const visibleEntries = visibleGroups.flatMap(([, list]) => list);

  let html = `
    <div style="margin-bottom:20px;">
      <h2 style="margin:0 0 4px; font-size:1.2rem; font-weight:700; letter-spacing:0.3px;">Current Affairs — ${activeCaMonth}</h2>
      <p style="margin:0 0 12px; font-size:0.82rem; color:var(--text-muted); font-family:var(--font-mono); letter-spacing:0.5px;">PIB + NEWS · AI-ENRICHED · ${data.length} ITEMS · ${activeFieldGroups.length} PRIMARY FIELDS · CYCLE: ${getExamCycleBounds().cycleLabel}</p>
      <p style="margin:0 0 12px; font-size:0.82rem; color:var(--accent); font-weight: 700; font-family:var(--font-mono); letter-spacing:0.5px; background: rgba(34,197,94,0.1); padding: 4px 8px; border-radius: 4px; display: inline-block;">${window.CA_META && window.CA_META.cycleNote ? window.CA_META.cycleNote : ''}</p>
      <p style="margin:0 0 12px; font-size:0.75rem; color:var(--info); font-style:italic; opacity: 0.9; clear: both;">Update Schedule: Refreshes daily with new intelligence briefs.</p>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button type="button" onclick="setCaPrimaryField('ALL')" style="cursor:pointer; font-family:var(--font-mono); font-size:0.68rem; font-weight:700; padding:4px 9px; border-radius:4px; background:${activeCaPrimaryField === 'ALL' ? 'rgba(34,197,94,0.22)' : 'rgba(255,255,255,0.05)'}; border:1px solid ${activeCaPrimaryField === 'ALL' ? 'var(--accent)' : 'var(--border)'}; color:${activeCaPrimaryField === 'ALL' ? 'var(--accent)' : 'var(--text-secondary)'}; letter-spacing:0.4px; white-space:nowrap; text-transform:uppercase; transition:all 0.2s;">ALL FIELDS&thinsp;·&thinsp;${data.length}</button>
        ${activeFieldGroups.map(([fieldName, list]) => {
          const col = getTopicColor(fieldName);
          const isSelected = activeCaPrimaryField === fieldName;
          const safeArg = fieldName.replace(/'/g, "\\'");
          return `<button type="button" onclick="setCaPrimaryField('${safeArg}')" onmouseover="this.style.background='${col}33'" onmouseout="this.style.background='${isSelected ? col + '33' : col + '15'}'" style="cursor:pointer; font-family:var(--font-mono); font-size:0.68rem; font-weight:700; padding:4px 9px; border-radius:4px; background:${isSelected ? col + '33' : col + '15'}; border:1px solid ${isSelected ? col : col + '55'}; color:${col}; letter-spacing:0.4px; white-space:nowrap; text-transform:uppercase; transition:all 0.2s; ${isSelected ? 'box-shadow:0 0 0 1px ' + col + '55;' : ''}">${fieldName}&thinsp;·&thinsp;${list.length}</button>`;
        }).join('')}
      </div>
    </div>
    <div style="height:1px; background:var(--border); margin-bottom:22px;"></div>
  `;

  visibleGroups.forEach(([fieldName, groupEntries]) => {
    const fieldColor = getTopicColor(fieldName);
    const safeTopic = fieldName.toUpperCase().replace(/[^a-zA-Z0-9]/g, '-').toLowerCase();

    html += `
      <div id="topic-${safeTopic}" style="display:flex; align-items:center; justify-content:space-between; gap:10px; margin:24px 0 12px; padding:8px 12px; background:${fieldColor}14; border-left:4px solid ${fieldColor}; border-radius:0 6px 6px 0;">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <span style="font-family:var(--font-mono); font-size:0.78rem; font-weight:800; letter-spacing:0.8px; color:${fieldColor}; text-transform:uppercase;">${fieldName}</span>
          <span style="font-family:var(--font-mono); font-size:0.66rem; font-weight:700; padding:1px 7px; border-radius:999px; background:${fieldColor}24; color:${fieldColor};">${groupEntries.length} ${groupEntries.length === 1 ? 'BRIEF' : 'BRIEFS'}</span>
        </div>
        ${activeCaPrimaryField !== 'ALL' ? `<button type="button" onclick="setCaPrimaryField('ALL')" style="background:transparent; border:1px solid var(--border); color:var(--text-secondary); font-family:var(--font-mono); font-size:0.64rem; padding:2px 8px; border-radius:4px; cursor:pointer; text-transform:uppercase;">Show All Fields</button>` : ''}
      </div>
    `;

    groupEntries.forEach(({ item, primaryField, subtopic, fieldColor: itemFieldColor }) => {
      const topicColor = itemFieldColor || getTopicColor(primaryField, item.topicColor);
      const topicLabel = primaryField.toUpperCase();
      const idAttr = '';

    

    const mainText   = item.text || item.summary || '';



    // UPSC Key Facts block

    let upscBox = '';

    if (item.upscHighlights && item.upscHighlights.length > 0) {

      const highlights = item.upscHighlights.filter(h => h && h.length > 5);

      if (highlights.length > 0) {

        upscBox = `

          <div style="margin-top:14px; padding:11px 14px; background:rgba(255,210,0,0.06); border:1px solid rgba(255,210,0,0.2); border-left:3px solid rgba(255,210,0,0.65); border-radius:0 5px 5px 0;">

            <div style="display:flex; align-items:center; gap:5px; font-size:0.67rem; font-weight:700; letter-spacing:1px; color:rgba(255,200,50,0.85); margin-bottom:8px; text-transform:uppercase; font-family:var(--font-mono);">

              <span style="color:rgba(255,200,50,0.85);">${SVG_FACTS}</span> UPSC Key Facts

            </div>

            <ul style="margin:0; padding-left:16px; display:flex; flex-direction:column; gap:5px; list-style:disc;">

              ${highlights.map(h => `<li style="font-size:0.86rem; color:var(--text-primary); line-height:1.55;">${h}</li>`).join('')}

            </ul>

          </div>

        `;

      }

    }



    // Institutional + Strategic block

    let contextBox = '';

    if (item.institutionalContext || item.strategicImportance) {

      contextBox = `

        <div style="margin-top:10px; display:grid; grid-template-columns:1fr 1fr; gap:8px;">

          ${item.institutionalContext ? `

          <div style="padding:9px 11px; background:rgba(${hexToRgb(topicColor)},0.07); border-radius:5px; border:1px solid rgba(${hexToRgb(topicColor)},0.18);">

            <div style="display:flex; align-items:center; gap:4px; font-size:0.65rem; font-weight:700; letter-spacing:0.8px; color:${topicColor}; margin-bottom:4px; text-transform:uppercase; font-family:var(--font-mono);">

              <span>${SVG_INST}</span> Institutional Context

            </div>

            <div style="font-size:0.84rem; color:var(--text-secondary); line-height:1.45;">${item.institutionalContext}</div>

          </div>` : ''}

          ${item.strategicImportance ? `

          <div style="padding:9px 11px; background:rgba(100,116,139,0.08); border-radius:5px; border:1px solid rgba(100,116,139,0.18);">

            <div style="display:flex; align-items:center; gap:4px; font-size:0.65rem; font-weight:700; letter-spacing:0.8px; color:var(--text-muted); margin-bottom:4px; text-transform:uppercase; font-family:var(--font-mono);">

              <span style="color:var(--text-muted);">${SVG_TARGET}</span> UPSC Relevance

            </div>

            <div style="font-size:0.84rem; color:var(--text-secondary); line-height:1.45;">${item.strategicImportance}</div>

          </div>` : ''}

        </div>

      `;

    }



    // Source Transparency block

    let sourceTransparencyBox = '';

    if (item.originalSource) {

      sourceTransparencyBox = `

        <div style="margin-top:10px; padding:10px; background:rgba(34,197,94,0.04); border:1px solid rgba(34,197,94,0.15); border-radius:6px; display:flex; flex-direction:column; gap:6px;">

          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">

            <div style="display:flex; align-items:center; gap:4px; font-size:0.65rem; font-weight:700; letter-spacing:0.8px; color:#4ade80; text-transform:uppercase; font-family:var(--font-mono);">

              <span style="display:inline-block; width:6px; height:6px; border-radius:50%; background:#4ade80; box-shadow:0 0 6px #4ade80;"></span> 

              Official Source Verification

            </div>

            <span style="font-size:0.65rem; font-weight:700; padding:1px 6px; border-radius:3px; background:rgba(34,197,94,0.12); color:#4ade80; border:1px solid rgba(34,197,94,0.25); font-family:var(--font-mono); text-transform:uppercase;">${item.verificationStatus || 'VERIFIED'}</span>

          </div>

          <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap:6px; font-size:0.75rem; color:var(--text-secondary);">

            <div><strong>Source:</strong> <span style="color:var(--text-primary);">${item.originalSource}</span></div>

            <div><strong>Published:</strong> <span style="color:var(--text-primary); font-family:var(--font-mono);">${item.publicationDate || new Date().toISOString().split('T')[0]}</span></div>

            ${item.relatedOfficialDocuments ? `<div><strong>Document Ref:</strong> <span style="color:var(--text-primary); font-style:italic;">${item.relatedOfficialDocuments}</span></div>` : ''}

          </div>

        </div>

      `;

    }



    // Legacy details fallback (dynamic to support all data formats like February/March)

    let legacyDetails = '';

    if (!item.upscHighlights && item.details && Object.keys(item.details).length > 0) {

      let detailsHtml = '';

      for (const [key, value] of Object.entries(item.details)) {

        if (!value || value === 'N/A' || value === '' || key === 'summary') continue;

        const labelMap = {
          'winner': (primaryField === 'Sports' || primaryField === 'Awards & Appointments') ? 'WINNER' : 'KEY ENTITY',
          'award': (primaryField === 'Sports' || primaryField === 'Awards & Appointments') ? 'AWARD' : 'FOCUS / EVENT',
          'nationality': (primaryField === 'Sports' || primaryField === 'Awards & Appointments') ? 'NATIONALITY' : 'REGION',
          'summary': 'SUMMARY'
        };
        let displayKey = labelMap[key] || key.replace(/_/g, ' ').toUpperCase();

        let displayValue = Array.isArray(value) ? value.join(', ') : String(value);

        

        detailsHtml += `<div style="color:var(--text-muted);font-weight:600;font-family:var(--font-mono);font-size:0.72rem;letter-spacing:0.5px;text-transform:uppercase;">${displayKey}</div><div style="font-weight:600;color:var(--text-primary);">${parseWikiLinks(displayValue)}</div>`;

      }

      

      if (detailsHtml) {

        legacyDetails = `

          <div style="display:grid; grid-template-columns:130px 1fr; gap:5px 14px; margin-top:12px; padding:11px; background:rgba(0,0,0,0.18); border-radius:5px; border-left:3px solid ${topicColor}; font-size:0.86rem;">

            ${detailsHtml}

          </div>

        `;

      }

    }



    html += `

      <div${idAttr} class="panel" style="margin-bottom:16px; border-left:3px solid ${topicColor}; padding:16px 18px; position:relative; overflow:hidden;">

        <div style="position:absolute; top:0; right:0; width:100px; height:100px; background:radial-gradient(circle at top right, rgba(${hexToRgb(topicColor)},0.06), transparent 70%); pointer-events:none;"></div>

        <div style="display:flex; align-items:center; gap:8px; margin-bottom:10px; flex-wrap:wrap;">

          <span style="font-family:var(--font-mono); font-size:0.65rem; font-weight:700; letter-spacing:0.8px; padding:3px 8px; border-radius:3px; background:${topicColor}1a; border:1px solid ${topicColor}44; color:${topicColor}; text-transform:uppercase; white-space:nowrap;">${topicLabel}</span>
          ${subtopic ? `<span style="font-family:var(--font-mono); font-size:0.62rem; font-weight:600; letter-spacing:0.4px; padding:2px 7px; border-radius:3px; background:rgba(255,255,255,0.05); border:1px solid var(--border); color:var(--text-secondary); white-space:nowrap;">${subtopic}</span>` : ''}

        </div>

        <div style="font-size:0.92rem; line-height:1.65; color:var(--text-primary); font-family:var(--font-main);">${parseWikiLinks(mainText)}</div>

        ${item.upscHighlights && item.upscHighlights.length > 0 ? `

          <div style="margin-top:14px; padding:11px 14px; background:rgba(255,210,0,0.06); border:1px solid rgba(255,210,0,0.2); border-left:3px solid rgba(255,210,0,0.65); border-radius:0 5px 5px 0;">

            <div style="display:flex; align-items:center; gap:5px; font-size:0.67rem; font-weight:700; letter-spacing:1px; color:rgba(255,200,50,0.85); margin-bottom:8px; text-transform:uppercase; font-family:var(--font-mono);">

              <span style="color:rgba(255,200,50,0.85);">${SVG_FACTS}</span> UPSC Key Facts

            </div>

            <ul style="margin:0; padding-left:16px; display:flex; flex-direction:column; gap:5px; list-style:disc;">

              ${item.upscHighlights.filter(h => h && h.length > 5).map(h => `<li style="font-size:0.86rem; color:var(--text-primary); line-height:1.55;">${parseWikiLinks(h)}</li>`).join('')}

            </ul>

          </div>

        ` : ''}

        ${legacyDetails}

        ${contextBox}

        ${sourceTransparencyBox}

        ${item.quickSummary ? `

          <details style="margin-top: 12px; border: 1px solid rgba(168, 85, 247, 0.2); border-radius: 6px; background: rgba(168, 85, 247, 0.02); overflow: hidden;">

            <summary style="padding: 10px 14px; font-weight: 700; font-size: 0.8rem; color: #c084fc; cursor: pointer; user-select: none; display: flex; align-items: center; justify-content: space-between; outline: none; background: rgba(168, 85, 247, 0.05);">

              <span>⚡ COMMAND INTEL: Click to expand UPSC Depth Analysis</span>

            </summary>

            <div style="padding: 16px; border-top: 1px solid rgba(168, 85, 247, 0.15); font-size: 0.88rem; line-height: 1.6; display: flex; flex-direction: column; gap: 14px; color: var(--text-secondary);">

              <div>

                <strong style="color: var(--accent); display: block; margin-bottom: 4px; font-family: var(--font-mono); font-size: 0.72rem; text-transform: uppercase;">Quick Summary (50-100 words)</strong>

                <div style="color: var(--text-primary); font-size: 0.9rem;">${parseWikiLinks(item.quickSummary)}</div>

              </div>

              

              <div>

                <strong style="color: var(--accent); display: block; margin-bottom: 4px; font-family: var(--font-mono); font-size: 0.72rem; text-transform: uppercase;">Detailed Analysis (500-1000 words)</strong>

                <div style="line-height: 1.65; white-space: pre-line;">${parseWikiLinks(item.detailedAnalysis)}</div>

              </div>

              

              <div>

                <strong style="color: var(--accent); display: block; margin-bottom: 4px; font-family: var(--font-mono); font-size: 0.72rem; text-transform: uppercase;">Background Context</strong>

                <div>${parseWikiLinks(item.backgroundContext)}</div>

              </div>



              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 4px;">

                <div>

                  <strong style="color: var(--accent); display: block; margin-bottom: 4px; font-family: var(--font-mono); font-size: 0.72rem; text-transform: uppercase;">Key Stakeholders</strong>

                  <ul style="padding-left: 16px; margin: 0; list-style: square;">

                    ${item.stakeholders ? item.stakeholders.map(s => `<li>${parseWikiLinks(s)}</li>`).join('') : '<li>General</li>'}

                  </ul>

                </div>

                <div>

                  <strong style="color: var(--accent); display: block; margin-bottom: 4px; font-family: var(--font-mono); font-size: 0.72rem; text-transform: uppercase;">Related Topics</strong>

                  <div style="display: flex; flex-wrap: wrap; gap: 6px;">

                    ${item.relatedTopics ? item.relatedTopics.map(t => `<span style="font-size: 0.75rem; background: rgba(255,255,255,0.05); padding: 2px 6px; border-radius: 4px; border: 1px solid rgba(255,255,255,0.08);">${parseWikiLinks(t)}</span>`).join('') : 'None'}

                  </div>

                </div>

              </div>



              <div style="margin-top: 6px; padding-top: 10px; border-top: 1px dashed rgba(255,255,255,0.08);">

                <strong style="color: var(--accent); display: block; margin-bottom: 6px; font-family: var(--font-mono); font-size: 0.72rem; text-transform: uppercase;">Exam Relevance Matrix</strong>

                <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; text-align: center; font-size: 0.72rem;">

                  ${item.examRelevanceMatrix ? Object.entries(item.examRelevanceMatrix).map(([exam, importance]) => `

                    <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); padding: 6px; border-radius: 4px;">

                      <div style="font-weight: bold; color: var(--text-muted);">${exam}</div>

                      <div style="color: ${importance.toLowerCase().includes('high') ? 'var(--danger)' : 'var(--text-primary)'}; font-weight: bold; margin-top: 2px;">${importance}</div>

                    </div>

                  `).join('') : ''}

                </div>

              </div>



              ${item.potentialQuestions ? `

                <div style="margin-top: 8px; padding: 12px; background: rgba(0,0,0,0.15); border-radius: 6px; border: 1px solid rgba(255,255,255,0.05); display: flex; flex-direction: column; gap: 8px; font-size: 0.82rem;">

                  <strong style="color: var(--info); font-family: var(--font-mono); font-size: 0.72rem; text-transform: uppercase;">💡 Analytical Doubts & SSB Scenarios</strong>

                  ${item.potentialQuestions.shortAnswers ? `<div><strong>Short Answer Qs:</strong><ul style="margin: 2px 0 0; padding-left: 16px;">${item.potentialQuestions.shortAnswers.map(q => `<li>${q}</li>`).join('')}</ul></div>` : ''}

                  ${item.potentialQuestions.interviewQuestions ? `<div><strong>Personal Interview Qs:</strong><ul style="margin: 2px 0 0; padding-left: 16px;">${item.potentialQuestions.interviewQuestions.map(q => `<li>${q}</li>`).join('')}</ul></div>` : ''}

                  ${item.potentialQuestions.ssbDiscussionTopics ? `<div><strong>SSB Group Discussion:</strong><ul style="margin: 2px 0 0; padding-left: 16px;">${item.potentialQuestions.ssbDiscussionTopics.map(t => `<li>${t}</li>`).join('')}</ul></div>` : ''}

                </div>

              ` : ''}

            </div>

          </details>

        ` : ''}

      </div>

    `;

    });

  });



  // MCQ section

  // Support both legacy `item.mcq` (object) and new advanced schema `item.mcqs` (array)

  const itemsWithMcq = [];

  visibleEntries.forEach(({ item, primaryField, subtopic, fieldColor }) => {

    if ((item.mcqs && Array.isArray(item.mcqs) && item.mcqs.length > 0) || (item.mcq && item.mcq.question)) {

      itemsWithMcq.push({ item, primaryField, subtopic, fieldColor });

    }

  });



  if (itemsWithMcq.length > 0) {

    html += `

      <div style="margin-top:32px; border-top:1px solid var(--border); padding-top:26px;">

        <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">

          <span style="color:var(--accent);">${SVG_QUIZ}</span>

          <h3 style="margin:0; font-size:1rem; font-weight:700; letter-spacing:0.3px;">UPSC Prelims Mock</h3>

        </div>

        <p style="color:var(--text-muted); font-size:0.82rem; margin:0 0 20px; font-family:var(--font-mono); letter-spacing:0.4px; text-transform:uppercase;">Current Affairs MCQs${activeCaPrimaryField !== 'ALL' ? ` · ${activeCaPrimaryField}` : ''} — Analytical, not recall-based</p>

        <div class="panel">

    `;



    itemsWithMcq.forEach(({ item, primaryField, subtopic, fieldColor }, index) => {

      const topicColor = fieldColor || getTopicColor(primaryField, item.topicColor);

      

      // Normalize to an array of questions to unify rendering

      const questionsToRender = [];

      if (item.mcqs && Array.isArray(item.mcqs)) {

        questionsToRender.push(...item.mcqs);

      } else if (item.mcq && item.mcq.question) {

        questionsToRender.push(item.mcq);

      }



      questionsToRender.forEach((qObj, qIdx) => {

        const uniqueId = `${item.id}-q${qIdx}`;

        html += `

          <div style="margin-bottom:26px; padding-bottom:22px; ${(index === itemsWithMcq.length - 1 && qIdx === questionsToRender.length - 1) ? '' : 'border-bottom:1px solid var(--border);'}" id="ca-mcq-${uniqueId}">

            <div style="display:flex; align-items:center; gap:6px; margin-bottom:10px; flex-wrap:wrap;">

              <span style="font-family:var(--font-mono); font-size:0.62rem; font-weight:700; letter-spacing:0.6px; padding:2px 6px; border-radius:3px; background:${topicColor}1a; color:${topicColor}; text-transform:uppercase;">${primaryField}</span>
              ${subtopic ? `<span style="font-family:var(--font-mono); font-size:0.6rem; font-weight:600; padding:1px 5px; border-radius:3px; background:rgba(255,255,255,0.05); color:var(--text-secondary);">${subtopic}</span>` : ''}

              <span style="font-family:var(--font-mono); font-size:0.65rem; color:var(--text-muted);">Q${index + 1}.${qIdx + 1}</span>

            </div>

            <p style="font-weight:600; font-size:0.94rem; margin:0 0 14px; line-height:1.55; color:var(--text-primary);">${qObj.question}</p>

            <div style="display:flex; flex-direction:column; gap:7px;">

        `;

        

        let correctValue = qObj.correct;

        // Legacy support: if correct is a string like "A", convert to index 0

        if (typeof correctValue === 'string') {

          correctValue = correctValue.charCodeAt(0) - 65;

        }

        

        if (qObj.options && Array.isArray(qObj.options)) {

          qObj.options.forEach((opt, optIdx) => {

            html += `

              <button class="action-btn" onclick="checkCaMcq('${uniqueId}', ${optIdx}, ${correctValue}, this)" style="text-align:left; width:100%; justify-content:flex-start; padding:9px 13px; font-family:var(--font-main);">

                <span style="font-family:var(--font-mono); font-weight:700; font-size:0.8rem; margin-right:10px; color:var(--text-muted); min-width:18px;">${String.fromCharCode(65 + optIdx)}</span>${opt}

              </button>

            `;

          });

        }

        

        html += `

            </div>

            <div class="solution-explanation" id="ca-explain-${uniqueId}" style="display:none; margin-top:12px;">${qObj.explanation}</div>

          </div>

        `;

      });

    });



    html += `

        </div>

      </div>

    `;

  }



  pane.innerHTML = html;

}



// Helper: hex color (#4f46e5) -> "79,70,229"

function hexToRgb(hex) {

  if (!hex || hex.length < 7) return '100,116,139';

  try {

    const r = parseInt(hex.slice(1,3),16);

    const g = parseInt(hex.slice(3,5),16);

    const b = parseInt(hex.slice(5,7),16);

    return `${r},${g},${b}`;

  } catch(_) { return '100,116,139'; }

}





function checkCaMcq(itemId, selectedIdx, correctIdx, btnElement) {

  const container = document.getElementById(`ca-mcq-${itemId}`);

  const explanationDiv = document.getElementById(`ca-explain-${itemId}`);

  

  container.querySelectorAll("button").forEach(btn => {

    btn.disabled = true;

    btn.style.opacity = "0.7";

  });

  

  if (selectedIdx === correctIdx) {

    btnElement.style.borderColor = "var(--accent)";

    btnElement.style.backgroundColor = "rgba(34, 197, 94, 0.1)";

    btnElement.style.color = "var(--accent)";

  } else {

    btnElement.style.borderColor = "var(--danger)";

    btnElement.style.backgroundColor = "rgba(239, 68, 68, 0.1)";

    btnElement.style.color = "var(--danger)";

    

    const correctBtn = container.querySelectorAll("button")[correctIdx];

    if (correctBtn) {

      correctBtn.style.borderColor = "var(--accent)";

      correctBtn.style.color = "var(--accent)";

    }

  }

  

  explanationDiv.style.display = "block";

}



// ==========================================

// 9.5. PYQ SEMANTIC SEARCH MODULE

// ==========================================



function executePyqSearch() {

  const inputEl = document.getElementById("pyq-search-input");

  const query = inputEl.value.trim().toLowerCase();

  const resultsContainer = document.getElementById("pyq-search-results");

  

  if (!query) {

    resultsContainer.style.display = "none";

    return;

  }

  

  // Search through CBT_EXAMS_DATABASE

  let matchedQuestions = [];

  CBT_EXAMS_DATABASE.forEach(exam => {

    exam.questions.forEach((q, idx) => {

      const qText = q.question.toLowerCase();

      const optionsText = q.options.join(" ").toLowerCase();

      if (qText.includes(query) || optionsText.includes(query)) {

        matchedQuestions.push({

          examTitle: exam.title,

          examName: exam.exam,

          questionObj: q,

          qIndex: idx + 1

        });

      }

    });

  });

  

  resultsContainer.style.display = "block";

  resultsContainer.innerHTML = "";

  

  if (matchedQuestions.length === 0) {

    resultsContainer.innerHTML = `<div style="color: var(--text-secondary); text-align: center; padding: 20px;">No Past Year Questions matched "${query}".</div>`;

    return;

  }

  

  const displayLimit = Math.min(matchedQuestions.length, 20);

  const titleHtml = `<div style="font-weight: 600; color: var(--accent); margin-bottom: 12px;">Found ${matchedQuestions.length} matches (showing top ${displayLimit}):</div>`;

  

  let cardsHtml = matchedQuestions.slice(0, displayLimit).map((match, i) => {

    const q = match.questionObj;

    const uid = 'pyq-' + Date.now() + '-' + i;

    

    let optionsHtml = '';

    q.options.forEach((opt, optIdx) => {

      const isCorrect = (optIdx === q.correct);

      optionsHtml += `

        <div style="padding: 8px; border: 1px solid var(--border); border-radius: 4px; margin-bottom: 4px; background: rgba(0,0,0,0.2);">

          <span style="font-weight: 600; margin-right: 8px;">${String.fromCharCode(65 + optIdx)}.</span> ${opt}

          <div class="pyq-ans-indicator ${uid}-ans" style="display: none; font-weight: 600; margin-top: 4px; ${isCorrect ? 'color: var(--accent);' : 'color: var(--danger);'}">

            ${isCorrect ? '✓ CORRECT ANSWER' : '✗ INCORRECT'}

          </div>

        </div>

      `;

    });

    

    return `

      <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border); border-radius: 8px; padding: 16px; margin-bottom: 16px; position: relative;">

        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">

          <span style="font-family: var(--font-logo); font-size: 0.75rem; background: var(--accent); color: #000; padding: 2px 8px; border-radius: 4px; font-weight: 700;">${match.examName}</span>

          <span style="font-size: 0.8rem; color: var(--text-secondary);">Source: ${match.examTitle} (Q.${match.qIndex})</span>

        </div>

        <div style="font-size: 1rem; color: var(--text-primary); margin-bottom: 16px; line-height: 1.5;">

          ${q.question}

        </div>

        <div style="margin-bottom: 16px;">

          ${optionsHtml}

        </div>

        <button class="btn-secondary" onclick="togglePyqAnswer('${uid}')" style="width: auto; padding: 6px 12px; font-size: 0.85rem;">Toggle Answer & Solution</button>

        <div id="${uid}-sol" style="display: none; margin-top: 12px; padding: 12px; border-left: 3px solid var(--info); background: rgba(14, 165, 233, 0.05); color: var(--text-secondary); font-size: 0.9rem;">

          <strong>Explanation:</strong><br/>

          ${q.explanation || 'Self-explanatory or factual based on the core syllabus.'}

        </div>

      </div>

    `;

  }).join('');

  

  resultsContainer.innerHTML = titleHtml + cardsHtml;

  

  if (window.MathJax && window.MathJax.typesetPromise) {

    window.MathJax.typesetPromise([resultsContainer]).catch(err => console.warn(err));

  }

}



function togglePyqAnswer(uid) {

  const indicators = document.querySelectorAll('.' + uid + '-ans');

  const solDiv = document.getElementById(uid + '-sol');

  

  if (!solDiv) return;

  const isCurrentlyVisible = solDiv.style.display === 'block';

  

  if (isCurrentlyVisible) {

    indicators.forEach(el => el.style.display = 'none');

    solDiv.style.display = 'none';

  } else {

    indicators.forEach(el => el.style.display = 'block');

    solDiv.style.display = 'block';

  }

}



// ==========================================

// SUPABASE DATA INITIALIZATION

// ==========================================

window.CBT_EXAMS_DATABASE = [];

window.isSupabaseLoaded = false;



async function initSupabaseData() {

  if (!window.supabaseClient) {

    console.warn("Supabase client not initialized.");

    return;

  }

  

  try {

    const mockHubContainer = document.getElementById("cbtMockList");

    if (mockHubContainer) {

      mockHubContainer.innerHTML = '<div style="padding: 20px;">Securely loading exam database from Supabase...</div>';

    }

    

    // Fetch exams

    const { data: exams, error: examsErr } = await window.supabaseClient.from('exams').select('*');

    if (examsErr) throw examsErr;

    

    // Fetch questions

    // In production with 10k+ questions, this should be paginated or loaded on-demand per exam

    const { data: questions, error: questionsErr } = await window.supabaseClient.from('questions').select('*');

    if (questionsErr) throw questionsErr;

    

    // Construct local object

    window.CBT_EXAMS_DATABASE = exams.map(exam => {

      return {

        id: exam.id,

        title: exam.title,

        duration: exam.duration,

        totalMarks: exam.total_marks,

        instructions: exam.instructions || [],

        sections: exam.sections || [],

        negativeMarking: exam.negative_marking,

        type: exam.type,

        exam: exam.title.includes('NDA') ? 'NDA' : (exam.title.includes('AFCAT') ? 'AFCAT' : 'CDS'),

        subject: exam.title.includes('Math') ? 'Mathematics' : (exam.title.includes('English') ? 'English' : 'General Studies & Aptitude'),

        questions: questions.filter(q => q.exam_id === exam.id).map(q => ({

          id: q.id,

          question: q.question,

          options: q.options,

          correct: q.correct,

          explanation: q.explanation,

          topicId: q.topic_id

        }))

      };

    });

    

    window.isSupabaseLoaded = true;

    console.log("Successfully loaded CBT DB from Supabase. Exams:", window.CBT_EXAMS_DATABASE.length);

    

    // If the user is on the mock hub screen, re-render it now that data is available

    if (document.getElementById("screen-cbt-mock-hub") && document.getElementById("screen-cbt-mock-hub").classList.contains("active")) {

      renderCbtMockHub();

    }

  } catch (err) {

    console.error("Failed to load data from Supabase:", err);

  }

}



// ==========================================

// 1. STATE MANAGEMENT & DOM ELEMENTS

// =============================================================================

// 10. CBT MOCK TEST ENGINE MODULE

// ==========================================

let activeExamFilter = "all";

let CBT_SESSION = null; 



// -- Drill-Down View Logic for CBT Mock Hub --

window.openCbtExam = function(examId, pushState = true) {

  if (pushState) window.location.hash = 'cbt-mock-hub/' + examId;

  activeExamFilter = examId;

  document.getElementById('cbt-active-exam-title').innerText = examId + ' Mock Exams';

  

  document.querySelectorAll('#screen-cbt-mock-hub .full-page-view').forEach(el => {

    el.style.display = 'none';

    el.classList.remove('active');

  });

  const listView = document.getElementById('cbt-view-list');

  if(listView) {

    listView.style.display = 'block';

    listView.classList.add('active');

  }

  

  renderCbtMockHub();

};



window.backToCbtExams = function(pushState = true) {

  if (pushState) {

    window.smartBack('cbt-mock-hub');

    return;

  }

  activeExamFilter = 'all';

  document.querySelectorAll('#screen-cbt-mock-hub .full-page-view').forEach(el => {

    el.style.display = 'none';

    el.classList.remove('active');

  });

  const examsView = document.getElementById('cbt-view-exams');

  if(examsView) {

    examsView.style.display = 'block';

    examsView.classList.add('active');

  }

}; 



function renderCbtMockHub() {

  const container = document.getElementById("exams-list-container");

  container.innerHTML = "";

  

  const subjectsMap = {

    "Mathematics": [],

    "English": [],

    "General Studies & Aptitude": []

  };



  CBT_EXAMS_DATABASE.forEach(exam => {

    if (activeExamFilter !== "all" && exam.exam !== activeExamFilter) {

      return;

    }

    

    const sub = exam.subject.toLowerCase();

    if (sub.includes("math")) {

      subjectsMap["Mathematics"].push(exam);

    } else if (sub.includes("english")) {

      subjectsMap["English"].push(exam);

    } else {

      subjectsMap["General Studies & Aptitude"].push(exam);

    }

  });



  for (const [subjectName, list] of Object.entries(subjectsMap)) {

    if (list.length === 0) continue;



    // Subject Group Header (spans full grid width)

    const sectionHeader = document.createElement("div");

    sectionHeader.style.cssText = "grid-column: 1 / -1; margin-top: 24px; margin-bottom: 12px; border-bottom: 2px solid var(--border); padding-bottom: 6px; display: flex; align-items: center; gap: 8px;";

    

    let subIcon = "📚";

    if (subjectName === "Mathematics") subIcon = "📐";

    else if (subjectName === "English") subIcon = "✍️";

    else subIcon = "🌍";



    sectionHeader.innerHTML = `<h2 style="color: var(--accent); font-family: var(--font-logo); font-size: 1.1rem; margin: 0; letter-spacing: 0.5px; text-transform: uppercase;">${subIcon} ${subjectName} Papers</h2>`;

    container.appendChild(sectionHeader);



    // Subject Group Cards

    list.forEach(exam => {

      const card = document.createElement("div");

      card.className = "exam-card panel";

      card.innerHTML = `

        <div class="exam-card-header">

          <div>

            <span class="exam-type-badge ${exam.exam.toLowerCase()}">${exam.exam}</span>

            <h3 class="exam-card-title" style="margin-top:8px;">${exam.title}</h3>

          </div>

        </div>

        

        <div class="exam-meta">

          <div class="meta-item">

            <span>Duration:</span>

            <span>${exam.duration} Mins</span>

          </div>

          <div class="meta-item">

            <span>Questions:</span>

            <span>${exam.questionsCount || (exam.questions ? exam.questions.length : 0)} Qs</span>

          </div>

          <div class="meta-item">

            <span>Correct:</span>

            <span>+${exam.rules.correctMarks}</span>

          </div>

          <div class="meta-item">

            <span>Incorrect:</span>

            <span>${exam.rules.incorrectMarks}</span>

          </div>

        </div>

        

        <button class="btn-primary" onclick="launchCbtPlayer('${exam.id}')">Start CBT Test</button>

      `;

      container.appendChild(card);

    });

  }

}



document.querySelectorAll('[data-exam-filter]').forEach(btn => {

  btn.addEventListener("click", () => {

    document.querySelectorAll('[data-exam-filter]').forEach(b => b.classList.remove("active"));

    btn.classList.add("active");

    activeExamFilter = btn.getAttribute("data-exam-filter");

    renderCbtMockHub();

  });

});



function launchCbtPlayer(examId) {

  const exam = CBT_EXAMS_DATABASE.find(e => e.id === examId);

  if (!exam) return;

  

  CBT_SESSION = {

    examData: exam,

    answers: Array(exam.questions.length).fill(null), 

    marked: Array(exam.questions.length).fill(false),  

    visited: Array(exam.questions.length).fill(false),  

    timeRemaining: exam.duration * 60,

    currentIdx: 0,

    timerId: null

  };

  

  CBT_SESSION.visited[0] = true; 

  document.getElementById("cbt-player-overlay").style.display = "flex";

  

  // Hide Ask Dronacharya Chatbot during test

  const launcher = document.getElementById("dronacharya-fab");

  if (launcher) launcher.style.display = "none";

  const panel = document.getElementById("dronacharya-panel");

  if (panel) panel.classList.remove("active");



  document.getElementById("cbt-active-title").innerText = exam.title;

  

  startCbtTimer();

  renderCbtPalette();

  renderCbtActiveQuestion();

}



function startCbtTimer() {

  if (CBT_SESSION.timerId) clearInterval(CBT_SESSION.timerId);

  const display = document.getElementById("cbt-active-timer");

  

  function updateTimerUI() {

    const mins = Math.floor(CBT_SESSION.timeRemaining / 60);

    const secs = CBT_SESSION.timeRemaining % 60;

    display.innerText = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

    

    if (CBT_SESSION.timeRemaining <= 0) {

      clearInterval(CBT_SESSION.timerId);

      alert("Time expired! Your test is submitting automatically.");

      submitCbtExam();

    } else {

      CBT_SESSION.timeRemaining--;

    }

  }

  

  updateTimerUI();

  CBT_SESSION.timerId = setInterval(updateTimerUI, 1000);

}



function renderCbtPalette() {

  const container = document.getElementById("cbt-palette-grid-container");

  container.innerHTML = "";

  

  CBT_SESSION.examData.questions.forEach((_, idx) => {

    const btn = document.createElement("button");

    btn.className = "palette-btn";

    btn.innerText = idx + 1;

    

    const isAnswered = CBT_SESSION.answers[idx] !== null;

    const isMarked = CBT_SESSION.marked[idx];

    const isVisited = CBT_SESSION.visited[idx];

    

    if (isAnswered && isMarked) {

      btn.className += " marked-review";

    } else if (isAnswered) {

      btn.className += " answered";

    } else if (isMarked) {

      btn.className += " marked-review";

    } else if (isVisited) {

      btn.className += " not-answered";

    } else {

      btn.className += " not-visited";

    }

    

    if (idx === CBT_SESSION.currentIdx) {

      btn.className += " active";

    }

    

    btn.addEventListener("click", () => {

      CBT_SESSION.currentIdx = idx;

      CBT_SESSION.visited[idx] = true;

      renderCbtPalette();

      renderCbtActiveQuestion();

    });

    

    container.appendChild(btn);

  });

}



function renderCbtActiveQuestion() {

  const currentIdx = CBT_SESSION.currentIdx;

  const q = CBT_SESSION.examData.questions[currentIdx];

  const total = CBT_SESSION.examData.questions.length;

  

  document.getElementById("cbt-question-index-label").innerText = `Question ${currentIdx + 1} of ${total}`;

  document.getElementById("cbt-marking-scheme-label").innerText = `Correct: +${CBT_SESSION.examData.rules.correctMarks} |Incorrect: ${CBT_SESSION.examData.rules.incorrectMarks}`;

  document.getElementById("cbt-active-question-text").innerText = q.question;

  

  const optionsContainer = document.getElementById("cbt-options-container");

  optionsContainer.innerHTML = "";

  

  q.options.forEach((opt, optIdx) => {

    const optDiv = document.createElement("div");

    optDiv.className = `cbt-option ${CBT_SESSION.answers[currentIdx] === optIdx ? 'selected' : ''}`;

    optDiv.innerHTML = `

      <div class="option-badge">${String.fromCharCode(65 + optIdx)}</div>

      <div class="option-text">${opt}</div>

    `;

    

    optDiv.addEventListener("click", () => {

      if (CBT_SESSION.answers[currentIdx] === optIdx) {

        CBT_SESSION.answers[currentIdx] = null; 

      } else {

        CBT_SESSION.answers[currentIdx] = optIdx;

      }

      renderCbtActiveQuestion();

      renderCbtPalette();

    });

    

    optionsContainer.appendChild(optDiv);

  });

}



document.getElementById("cbt-btn-save-next").addEventListener("click", () => {

  const nextIdx = CBT_SESSION.currentIdx + 1;

  if (nextIdx < CBT_SESSION.examData.questions.length) {

    CBT_SESSION.currentIdx = nextIdx;

    CBT_SESSION.visited[nextIdx] = true;

    renderCbtPalette();

    renderCbtActiveQuestion();

  }

});



document.getElementById("cbt-btn-prev").addEventListener("click", () => {

  const prevIdx = CBT_SESSION.currentIdx - 1;

  if (prevIdx >= 0) {

    CBT_SESSION.currentIdx = prevIdx;

    CBT_SESSION.visited[prevIdx] = true;

    renderCbtPalette();

    renderCbtActiveQuestion();

  }

});



document.getElementById("cbt-btn-clear").addEventListener("click", () => {

  CBT_SESSION.answers[CBT_SESSION.currentIdx] = null;

  CBT_SESSION.marked[CBT_SESSION.currentIdx] = false;

  renderCbtActiveQuestion();

  renderCbtPalette();

});



document.getElementById("cbt-btn-mark-review").addEventListener("click", () => {

  CBT_SESSION.marked[CBT_SESSION.currentIdx] = true;

  const nextIdx = CBT_SESSION.currentIdx + 1;

  if (nextIdx < CBT_SESSION.examData.questions.length) {

    CBT_SESSION.currentIdx = nextIdx;

    CBT_SESSION.visited[nextIdx] = true;

  }

  renderCbtPalette();

  renderCbtActiveQuestion();

});



document.getElementById("cbt-btn-submit-exam").addEventListener("click", () => {

  const exam = CBT_SESSION.examData;

  let attemptedCount = 0;

  exam.questions.forEach((q, idx) => {

    if (CBT_SESSION.answers[idx] !== null) {

      attemptedCount++;

    }

  });



  const totalQuestions = exam.questions.length;

  const isCompleted = attemptedCount === totalQuestions;



  if (isCompleted) {

    const confirmSubmit = confirm("You have completed all questions. Are you sure you want to end the test and view the performance report?");

    if (confirmSubmit) {

      // Restore chatbot icon

      const launcher = document.getElementById("dronacharya-fab");

      if (launcher) launcher.style.display = "flex";

      submitCbtExam();

    }

  } else {

    const confirmExit = confirm(`You have only attempted ${attemptedCount} out of ${totalQuestions} questions. Ending the test now will abort your attempt and return you to the Dashboard. Proceed?`);

    if (confirmExit) {

      if (CBT_SESSION.timerId) clearInterval(CBT_SESSION.timerId);

      document.getElementById("cbt-player-overlay").style.display = "none";

      // Restore chatbot icon

      const launcher = document.getElementById("dronacharya-fab");

      if (launcher) launcher.style.display = "flex";

      window.handleRoute();

    }

  }



  // Global double-click handler for AI explanation (Wiki Link style)

  document.addEventListener('dblclick', function(e) {

    // Ignore inputs and textareas so we don't interrupt typing/editing

    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) {

      return;

    }

    

    const selection = window.getSelection();

    const selectedText = selection.toString().trim();

    

    // Check if it's a valid word/phrase (2-40 chars, contains letters)

    if (selectedText.length > 1 && selectedText.length < 40 && /[a-zA-Z]/.test(selectedText)) {

      // Remove trailing/leading punctuation

      const cleanWord = selectedText.replace(/^[^\w]+|[^\w]+$/g, '');

      if (cleanWord.length > 1 && typeof window.triggerDoubtExplain === 'function') {

        window.triggerDoubtExplain(cleanWord, e.target);

        // Clear selection to avoid visual clutter

        if (selection.removeAllRanges) {

          selection.removeAllRanges();

        }

      }

    }

  });

});



function submitCbtExam() {

  if (CBT_SESSION.timerId) clearInterval(CBT_SESSION.timerId);

  const exam = CBT_SESSION.examData;

  let correctCount = 0;

  let incorrectCount = 0;

  let attemptedCount = 0;

  

  exam.questions.forEach((q, idx) => {

    const ans = CBT_SESSION.answers[idx];

    if (ans !== null) {

      attemptedCount++;

      

      // Track weakness heuristically

      const topicId = q.topicId || exam.id; // Fallback to exam.id

      if (!STATE.weaknessStats[topicId]) {

        STATE.weaknessStats[topicId] = { attempts: 0, incorrect: 0 };

      }

      STATE.weaknessStats[topicId].attempts++;



      if (ans === q.correct) {

        correctCount++;

      } else {

        incorrectCount++;

        STATE.weaknessStats[topicId].incorrect++;

      }

    }

  });

  

  const totalQuestions = exam.questions.length;

  const gain = correctCount * exam.rules.correctMarks;

  const loss = incorrectCount * Math.abs(exam.rules.incorrectMarks);

  const netScore = parseFloat((gain - loss).toFixed(2));

  const maxPossible = totalQuestions * exam.rules.correctMarks;

  const accuracy = attemptedCount > 0 ? ((correctCount / attemptedCount) * 100).toFixed(1) : 0;

  

  document.getElementById("cbt-player-overlay").style.display = "none";

  

  const scoreRecord = {

    examId: exam.id,

    examTitle: exam.title,

    score: netScore,

    maxScore: maxPossible,

    date: new Date().toLocaleDateString()

  };

  

  STATE.cbtScores.push(scoreRecord);

  saveState(); 

  

  document.getElementById("report-exam-title").innerText = exam.title;

  document.getElementById("report-final-score").innerText = netScore + " / " + maxPossible;

  

  const qualified = netScore >= (maxPossible * 0.4);

  const verdict = document.getElementById("report-verdict");

  if (qualified) {

    verdict.innerText = "QUALIFIED (Target Mock Cut-Off Surpassed)";

    verdict.style.color = "var(--accent)";

  } else {

    verdict.innerText = "UNQUALIFIED (Needs more revision & practice)";

    verdict.style.color = "var(--danger)";

  }

  

  document.getElementById("report-total-qs").innerText = totalQuestions;

  document.getElementById("report-attempted-qs").innerText = attemptedCount;

  document.getElementById("report-correct-qs").innerText = `${correctCount} (Gain +${gain.toFixed(2)})`;

  document.getElementById("report-incorrect-qs").innerText = `${incorrectCount} (Loss -${loss.toFixed(2)})`;

  document.getElementById("report-accuracy").innerText = accuracy + "%";

  

  // 1. Tactical Performance Heatmap Grid

  const heatmapGrid = document.getElementById("report-heatmap-grid");

  if (heatmapGrid) {

    heatmapGrid.innerHTML = "";

    exam.questions.forEach((q, idx) => {

      const userAns = CBT_SESSION.answers[idx];

      const isCorrect = userAns === q.correct;



      const square = document.createElement("div");

      square.style.cssText = `

        height: 28px;

        border-radius: 4px;

        display: flex;

        align-items: center;

        justify-content: center;

        font-size: 0.72rem;

        font-weight: 700;

        color: white;

        cursor: pointer;

        transition: transform 0.2s ease;

        background-color: ${userAns === null ? '#4b5563' : (isCorrect ? '#22c55e' : '#ef4444')};

      `;

      square.innerText = idx + 1;

      square.title = `Question ${idx + 1}: ${userAns === null ? 'Unattempted' : (isCorrect ? 'Correct' : 'Incorrect')}`;



      square.addEventListener("click", () => {

        const targetEl = document.getElementById(`solution-question-${idx + 1}`);

        if (targetEl) {

          targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });

          const originalBorder = targetEl.style.borderColor;

          targetEl.style.borderColor = 'var(--accent)';

          targetEl.style.boxShadow = '0 0 15px var(--accent)';

          setTimeout(() => {

            targetEl.style.borderColor = originalBorder;

            targetEl.style.boxShadow = 'none';

          }, 1500);

        }

      });



      square.addEventListener("mouseenter", () => {

        square.style.transform = "scale(1.15)";

      });

      square.addEventListener("mouseleave", () => {

        square.style.transform = "scale(1)";

      });



      heatmapGrid.appendChild(square);

    });

  }

  // Radar Chart Analytics Generation
  const ctxRadar = document.getElementById('report-radar-chart');
  if (ctxRadar) {
    if (window.radarChartInstance) {
      window.radarChartInstance.destroy();
    }
    
    // Calculate performance per micro-topic
    const topicStats = {};
    exam.questions.forEach((q, idx) => {
      const topic = q.topicId || 'General';
      if (!topicStats[topic]) topicStats[topic] = { correct: 0, total: 0 };
      topicStats[topic].total += 1;
      if (CBT_SESSION.answers[idx] === q.correct) {
        topicStats[topic].correct += 1;
      }
    });

    const labels = Object.keys(topicStats).map(t => t.toUpperCase().replace(/-/g, ' '));
    const dataPoints = Object.values(topicStats).map(stat => Math.round((stat.correct / stat.total) * 100));

    window.radarChartInstance = new Chart(ctxRadar, {
      type: 'radar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Micro-Topic Accuracy (%)',
          data: dataPoints,
          backgroundColor: 'rgba(34, 197, 94, 0.2)',
          borderColor: '#22c55e',
          pointBackgroundColor: '#22c55e',
          pointBorderColor: '#fff',
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: '#22c55e',
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          r: {
            angleLines: { color: 'rgba(255, 255, 255, 0.1)' },
            grid: { color: 'rgba(255, 255, 255, 0.1)' },
            pointLabels: {
              color: '#94a3b8',
              font: { family: "'Inter', sans-serif", size: 10, weight: 'bold' }
            },
            ticks: {
              color: '#64748b',
              backdropColor: 'transparent',
              stepSize: 20,
              min: 0,
              max: 100
            }
          }
        },
        plugins: {
          legend: { display: false }
        }
      }
    });
  }

  // 2. AI Error Reconciliation Analysis

  const wrongAnswersInfo = [];

  exam.questions.forEach((q, idx) => {

    const userAns = CBT_SESSION.answers[idx];

    if (userAns !== null && userAns !== q.correct) {

      wrongAnswersInfo.push({

        num: idx + 1,

        question: q.question,

        selected: q.options[userAns],

        correctAnswer: q.options[q.correct]

      });

    }

  });



  const aiBox = document.getElementById("report-ai-reconciliation");

  const aiText = document.getElementById("report-ai-analysis-text");

  const aiSpinner = document.getElementById("report-ai-spinner");



  if (aiBox && aiText) {

    aiBox.style.display = "block";

    if (wrongAnswersInfo.length === 0) {

      if (aiSpinner) aiSpinner.style.display = "none";

      aiText.innerHTML = "<strong>Congratulations Officer!</strong> You marked zero wrong answers. Complete tactical dominance achieved!";

    } else {

      if (aiSpinner) aiSpinner.style.display = "inline-block";

      aiText.innerText = "Analyzing incorrect answers and formulating concept corrections...";



      const prompt = `You are Dronacharya, the expert military tutor. A student just took the exam "${exam.title}" and got the following questions wrong:

${JSON.stringify(wrongAnswersInfo.slice(0, 15))}



For each wrong question, your reconciliation analysis MUST:

1. Mention the entire question text explicitly.

2. Clearly state the correct answer option text.

3. Identify the conceptual gap and explain the core correction.

4. Give a brief, practical memory tip or mnemonic to avoid repeating this error.



Format the output beautifully as structured HTML using subheadings, <strong> tags, and bulleted lists. Keep it completely emoji-free and highly authoritative.`;



      fetch('/api/gemini', {

        method: 'POST',

        headers: { 'Content-Type': 'application/json' },

        body: JSON.stringify({

          model: 'gemini-2.5-flash',

          contents: [{ parts: [{ text: prompt }] }]

        })

      })

      .then(res => res.json())

      .then(data => {

        const reply = data.candidates[0].content.parts[0].text;

        if (aiSpinner) aiSpinner.style.display = "none";

        aiText.innerHTML = parseWikiLinks(reply);

      })

      .catch(err => {

        if (aiSpinner) aiSpinner.style.display = "none";

        aiText.innerHTML = `<span style="color:var(--danger)">Guru AI analysis uplink timed out. Please review the solutions walkthrough below.</span>`;

      });

    }

  }



  // 3. Solutions Walkthrough List

  const solutionsContainer = document.getElementById("report-solutions-list");

  if (solutionsContainer) {

    solutionsContainer.innerHTML = "";



    exam.questions.forEach((q, idx) => {

      const userAns = CBT_SESSION.answers[idx];

      const isCorrect = userAns === q.correct;



      const div = document.createElement("div");

      div.className = `solution-item ${userAns === null ? '' : (isCorrect ? 'correct' : 'incorrect')}`;

      div.id = `solution-question-${idx + 1}`;



      let userAnsText = userAns === null ? "UNATTEMPTED" : `${String.fromCharCode(65 + userAns)}. ${q.options[userAns]}`;

      let correctAnsText = `${String.fromCharCode(65 + q.correct)}. ${q.options[q.correct]}`;



      div.innerHTML = `

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">

          <span class="solution-badge ${userAns === null ? '' : (isCorrect ? 'correct' : 'incorrect')}">

            ${userAns === null ? 'Unattempted' : (isCorrect ? 'Correct' : 'Incorrect')}

          </span>

          <span style="font-family:var(--font-mono); font-size:0.8rem; color:var(--text-muted); font-weight:600;">Question ${idx + 1}</span>

        </div>

        <p style="font-weight:600; margin:10px 0;">${q.question}</p>

        <div style="font-size:0.85rem; margin-bottom:8px;">

          <div>Your Answer: <strong style="${userAns === null ? '' : (isCorrect ? 'color:var(--accent);' : 'color:var(--danger);')}">${userAnsText}</strong></div>

          <div>Correct Answer: <strong style="color:var(--accent);">${correctAnsText}</strong></div>

        </div>

        <div class="solution-explanation">

          <strong>Solution walkthrough:</strong><br>

          ${q.explanation}

        </div>

      `;

      solutionsContainer.appendChild(div);

    });

  }



  // Refresh current affairs after every exam

  if (typeof refreshCurrentAffairs === 'function') {

    const isNdaOrCds = exam.id.startsWith("nda-") || exam.id.startsWith("cds-");

    refreshCurrentAffairs(isNdaOrCds);

  }



  document.getElementById("cbt-report-overlay").style.display = "block";

}



function closeCbtReport() {

  document.getElementById("cbt-report-overlay").style.display = "none";

  window.handleRoute();

}



// ==========================================

// 11. AI REVISION QUESTION GENERATOR MODULE

// ==========================================

const PRESET_SUGGESTIONS = [

  { id: "matrices", text: "Matrices and Determinants" },

  { id: "fundamental-rights", text: "Fundamental Rights" },

  { id: "optics", text: "Optics Laws & Refraction" },

  { id: "commands", text: "Military Command Centers" },

  { id: "history-movement", text: "Indian National Movement" },

  { id: "indian-monsoon", text: "Monsoon & Soils of India" },

  { id: "rbi-monetary", text: "RBI & Monetary Policy" },

  { id: "biology", text: "Cell Biology & Human Systems" },

  { id: "govt-schemes", text: "Government Schemes" },

  { id: "ca-red-sea-crisis", text: "Red Sea Maritime Security" },

  { id: "ca-quad-indopacific", text: "Quad Indo-Pacific Strategy" },

  { id: "ca-defense-acquisitions", text: "Key Defense Acquisitions" }

];



function renderAiConsoleSuggestions() {

  const container = document.getElementById("ai-suggestion-container");

  container.innerHTML = "";

  

  PRESET_SUGGESTIONS.forEach(s => {

    const chip = document.createElement("div");

    chip.className = "suggestion-chip";

    chip.innerText = s.text;

    chip.addEventListener("click", () => {

      document.getElementById("ai-custom-topic-input").value = s.text;

      triggerAiQuestionGeneration(s.id);

    });

    container.appendChild(chip);

  });

}



// Toggle image upload row depending on selected Ask Dronacharya mode

document.querySelectorAll('input[name="ai-mode"]').forEach(radio => {

  radio.addEventListener('change', (e) => {

    const imgContainer = document.getElementById('ai-image-upload-container');

    if (imgContainer) {

      imgContainer.style.display = (e.target.value === 'solve' || e.target.value === 'recon') ? 'flex' : 'none';

    }

    const topicInputRow = document.querySelector('.ai-query-input-row');

    if (topicInputRow) {

       topicInputRow.style.display = e.target.value === 'recon' ? 'none' : 'flex';

    }

  });

});



document.getElementById("ai-generate-btn").addEventListener("click", async () => {

  const query = document.getElementById("ai-custom-topic-input").value.trim();

  const fileInput = document.getElementById("ai-doubt-image-input");

  const hasImage = fileInput && fileInput.files && fileInput.files[0];

  if (!query && !hasImage) {

    alert("Please enter a topic or attach a doubt image.");

    return;

  }

  const mode = document.querySelector('input[name="ai-mode"]:checked').value;

  let templateKey = null;

  const lowerQuery = query.toLowerCase();

  if (lowerQuery.includes("matrix") || lowerQuery.includes("determinant")) templateKey = "matrices";

  else if (lowerQuery.includes("right") || lowerQuery.includes("article")) templateKey = "fundamental-rights";

  else if (lowerQuery.includes("optic") || lowerQuery.includes("refract") || lowerQuery.includes("mirror") || lowerQuery.includes("lens")) templateKey = "optics";

  else if (lowerQuery.includes("command") || lowerQuery.includes("headquarter") || lowerQuery.includes("military")) templateKey = "commands";

  else if (lowerQuery.includes("schedule")) templateKey = "schedules-constitution";

  else if (lowerQuery.includes("newton") || lowerQuery.includes("motion") || lowerQuery.includes("law")) templateKey = "newton-laws";

  else if (lowerQuery.includes("exercise") || lowerQuery.includes("bilateral")) templateKey = "joint-exercises";

  else if (lowerQuery.includes("acid") || lowerQuery.includes("base") || lowerQuery.includes("indicator")) templateKey = "acids-bases";

  else if (lowerQuery.includes("history") || lowerQuery.includes("national") || lowerQuery.includes("movement") || lowerQuery.includes("gandhi") || lowerQuery.includes("congress") || lowerQuery.includes("inc")) templateKey = "history-movement";

  else if (lowerQuery.includes("monsoon") || lowerQuery.includes("soil") || lowerQuery.includes("rain") || lowerQuery.includes("pass") || lowerQuery.includes("river") || lowerQuery.includes("geography")) templateKey = "indian-monsoon";

  else if (lowerQuery.includes("scheme") || lowerQuery.includes("welfare") || lowerQuery.includes("yojana") || lowerQuery.includes("pension") || lowerQuery.includes("mgnrega")) templateKey = "govt-schemes";

  else if (lowerQuery.includes("rbi") || lowerQuery.includes("monetary") || lowerQuery.includes("rate") || lowerQuery.includes("repo") || lowerQuery.includes("tax") || lowerQuery.includes("gst") || lowerQuery.includes("economics") || lowerQuery.includes("plan")) templateKey = "rbi-monetary";

  else if (lowerQuery.includes("cell") || lowerQuery.includes("organelle") || lowerQuery.includes("biology") || lowerQuery.includes("circulatory") || lowerQuery.includes("blood") || lowerQuery.includes("hormone") || lowerQuery.includes("disease") || lowerQuery.includes("physiol") || lowerQuery.includes("pathogen")) templateKey = "biology";

  else if (lowerQuery.includes("red sea") || lowerQuery.includes("crisis") || lowerQuery.includes("houthi") || lowerQuery.includes("sankalp") || lowerQuery.includes("bab-el-mandeb") || lowerQuery.includes("aden")) templateKey = "ca-red-sea-crisis";

  else if (lowerQuery.includes("quad") || lowerQuery.includes("indo-pacific") || lowerQuery.includes("first island chain") || lowerQuery.includes("malabar")) templateKey = "ca-quad-indopacific";

  else if (lowerQuery.includes("acquisition") || lowerQuery.includes("rafale-m") || lowerQuery.includes("scorpene") || lowerQuery.includes("submarine") || lowerQuery.includes("vikrant") || lowerQuery.includes("procurement")) templateKey = "ca-defense-acquisitions";

  else if (lowerQuery.includes("icet") || lowerQuery.includes("mq-9b") || lowerQuery.includes("predator") || lowerQuery.includes("drone") || lowerQuery.includes("seaguardian") || lowerQuery.includes("skyguardian")) templateKey = "ca-icet-drones";

  else if (lowerQuery.includes("c-295") || lowerQuery.includes("c295") || lowerQuery.includes("airbus") || lowerQuery.includes("vadodara") || lowerQuery.includes("spain")) templateKey = "ca-spain-c295";

  else if (lowerQuery.includes("space nuclear") || lowerQuery.includes("nuclear space") || lowerQuery.includes("mirv") || lowerQuery.includes("agni") || lowerQuery.includes("divyastra")) templateKey = "ca-space-nuclear";



  if (mode === "questions") {

    triggerAiQuestionGeneration(templateKey, query);

  } else if (mode === "solve") {

    await triggerAiSolveDoubt(templateKey, query);

  } else if (mode === "recon") {

    await triggerAiVisualRecon();

  } else if (mode === "cheatsheet") {

    await triggerAiCheatSheetGeneration(query);

  }

});



function stitchCheatSheetHtmlChunks(existingHtml, nextChunk) {
  let cleanChunk = (nextChunk || "")
    .replace(/^```html\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  if (!existingHtml) return cleanChunk;
  if (!cleanChunk) return existingHtml;

  // If the continuation accidentally repeated a suffix of existingHtml, remove the overlap
  const tailLen = Math.min(existingHtml.length, 800);
  const tail = existingHtml.slice(-tailLen);
  let overlapLen = 0;
  for (let len = Math.min(tail.length, cleanChunk.length); len >= 12; len--) {
    if (tail.endsWith(cleanChunk.slice(0, len))) {
      overlapLen = len;
      break;
    }
  }
  if (overlapLen > 0) {
    cleanChunk = cleanChunk.slice(overlapLen);
  }

  // If existingHtml ended inside an unclosed opening '<tag...' and cleanChunk restarted with '<', trim the broken tail tag
  let baseHtml = existingHtml;
  const lastOpenBracket = baseHtml.lastIndexOf("<");
  const lastCloseBracket = baseHtml.lastIndexOf(">");
  if (lastOpenBracket > lastCloseBracket && cleanChunk.trimStart().startsWith("<")) {
    baseHtml = baseHtml.slice(0, lastOpenBracket);
  }

  return baseHtml + "\n" + cleanChunk;
}

function isCheatSheetOutputComplete(html, finishReason) {
  if (!html || html.trim().length < 200) return false;
  if (html.includes("<!-- CHEAT_SHEET_COMPLETE -->")) return true;
  if (finishReason === "MAX_TOKENS" || finishReason === "LENGTH" || finishReason === "length") return false;

  // Check if HTML ends mid-tag
  const trimmed = html.trim();
  if (!trimmed.endsWith(">")) return false;

  const openDivs = (html.match(/<div\b/gi) || []).length;
  const closeDivs = (html.match(/<\/div\s*>/gi) || []).length;
  // If model stopped naturally (STOP) after generating a complete sheet and at most outer wrapper divs are unclosed, treat as complete
  if (finishReason === "STOP" && trimmed.length > 1500 && (openDivs - closeDivs) <= 2) {
    return true;
  }
  if (openDivs > closeDivs) return false;

  return true;
}

function sanitizeAndUnclipCheatSheetHtml(rawHtml) {
  let cleaned = (rawHtml || "")
    .replace(/```html/gi, "")
    .replace(/```/g, "")
    .replace(/<!--\s*CHEAT_SHEET_COMPLETE\s*-->/gi, "")
    .trim();

  // Strip fixed page/A4 height, fixed card heights (>16px), max-height, aspect-ratio, line-clamp,
  // grid-auto-rows, and ALL overflow clipping (overflow, overflow-x, overflow-y) inside generated <style> blocks
  cleaned = cleaned.replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, (fullMatch, cssContent) => {
    const safeCss = cssContent
      .replace(/max-height\s*:\s*[^;!}]+(?:!important)?\s*;?/gi, "max-height: none;")
      .replace(/aspect-ratio\s*:\s*[^;!}]+(?:!important)?\s*;?/gi, "aspect-ratio: auto;")
      .replace(/overflow(?:-[xy])?\s*:\s*(?:hidden|auto|scroll|clip)(?:\s+(?:hidden|auto|scroll|clip))?(?:\s*!important)?\s*;?/gi, "overflow: visible;")
      .replace(/(?:-webkit-)?line-clamp\s*:\s*[^;!}]+(?:!important)?\s*;?/gi, "")
      .replace(/text-overflow\s*:\s*ellipsis(?:\s*!important)?\s*;?/gi, "text-overflow: clip;")
      .replace(/grid-auto-rows\s*:\s*[^;!}]+(?:!important)?\s*;?/gi, "grid-auto-rows: auto;")
      .replace(/(?<![a-z-])height\s*:\s*(?:297mm|210mm|1122px|1123px|100vh|100dvh|100%|\d+(?:\.\d+)?(?:px|rem|em))(?:\s*!important)?\s*;?/gi, (m) => {
        const pxMatch = m.match(/(\d+(?:\.\d+)?)px/i);
        if (pxMatch && parseFloat(pxMatch[1]) <= 16) return m; // preserve tiny dividers/dots <= 16px
        const emMatch = m.match(/(\d+(?:\.\d+)?)(?:rem|em)/i);
        if (emMatch && parseFloat(emMatch[1]) <= 1.2) return m;
        return "height: auto;";
      });
    return `<style>${safeCss}</style>`;
  });

  // Fix stray literal `\%` written outside LaTeX math delimiters (e.g. `Profit\% =`)
  {
    const mathSegRe = /(\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$[^$\n]+?\$|<style[^>]*>[\s\S]*?<\/style>)/gi;
    cleaned = cleaned.split(mathSegRe).map((seg, idx) => (idx % 2 === 1 ? seg : seg.replace(/\\%/g, "%"))).join("");
  }

  // Balance any unclosed <div> tags if continuation limit was reached
  const openDivs = (cleaned.match(/<div\b/gi) || []).length;
  const closeDivs = (cleaned.match(/<\/div\s*>/gi) || []).length;
  if (openDivs > closeDivs) {
    cleaned += "\n" + "</div>".repeat(openDivs - closeDivs);
  }

  const unclipOverrideStyle = `
    <style>
      #cheat-sheet-content,
      #cheat-sheet-content .printable-cheat-sheet,
      .printable-cheat-sheet,
      #cheat-sheet-content .printable-cheat-sheet *,
      .printable-cheat-sheet * {
        max-height: none !important;
        box-sizing: border-box !important;
      }
      #cheat-sheet-content,
      #cheat-sheet-content .printable-cheat-sheet,
      .printable-cheat-sheet {
        height: auto !important;
        min-height: 0 !important;
        overflow: visible !important;
        overflow-x: visible !important;
        overflow-y: visible !important;
        aspect-ratio: auto !important;
      }
      #cheat-sheet-content .printable-cheat-sheet *:not(svg):not(path):not(mjx-container):not(mjx-container *),
      .printable-cheat-sheet *:not(svg):not(path):not(mjx-container):not(mjx-container *) {
        max-width: 100% !important;
        min-width: 0 !important;
        white-space: normal !important;
        word-break: normal !important;
        overflow-wrap: break-word !important;
        hyphens: none !important;
        overflow: visible !important;
        overflow-x: visible !important;
        overflow-y: visible !important;
        -webkit-line-clamp: unset !important;
        line-clamp: unset !important;
        text-overflow: clip !important;
      }
      #cheat-sheet-content .printable-cheat-sheet [class*="card"],
      #cheat-sheet-content .printable-cheat-sheet [class*="box"],
      #cheat-sheet-content .printable-cheat-sheet [class*="item"],
      #cheat-sheet-content .printable-cheat-sheet [class*="row"],
      #cheat-sheet-content .printable-cheat-sheet [class*="formula"],
      #cheat-sheet-content .printable-cheat-sheet [class*="eq"],
      #cheat-sheet-content .printable-cheat-sheet [class*="block"],
      #cheat-sheet-content .printable-cheat-sheet [class*="tile"],
      #cheat-sheet-content .printable-cheat-sheet [class*="status"],
      #cheat-sheet-content .printable-cheat-sheet [class*="pill"],
      #cheat-sheet-content .printable-cheat-sheet [class*="badge"],
      #cheat-sheet-content .printable-cheat-sheet [class*="tag"],
      .printable-cheat-sheet [class*="card"],
      .printable-cheat-sheet [class*="box"],
      .printable-cheat-sheet [class*="item"],
      .printable-cheat-sheet [class*="row"],
      .printable-cheat-sheet [class*="formula"],
      .printable-cheat-sheet [class*="eq"],
      .printable-cheat-sheet [class*="block"],
      .printable-cheat-sheet [class*="tile"],
      .printable-cheat-sheet [class*="status"],
      .printable-cheat-sheet [class*="pill"],
      .printable-cheat-sheet [class*="badge"],
      .printable-cheat-sheet [class*="tag"] {
        height: auto !important;
        min-height: 0 !important;
        overflow: visible !important;
        white-space: normal !important;
        word-break: normal !important;
        overflow-wrap: break-word !important;
        max-width: 100% !important;
        min-width: 0 !important;
      }
      #cheat-sheet-content mjx-assistive-mml,
      .printable-cheat-sheet mjx-assistive-mml {
        display: none !important;
        visibility: hidden !important;
      }
      #cheat-sheet-content mjx-container,
      .printable-cheat-sheet mjx-container {
        display: inline-block !important;
        max-width: 100% !important;
        overflow: visible !important;
        vertical-align: middle !important;
        line-height: normal !important;
        margin: 0 2px !important;
      }
      #cheat-sheet-content mjx-container svg,
      .printable-cheat-sheet mjx-container svg {
        display: inline-block !important;
        vertical-align: middle !important;
        max-width: 100% !important;
        overflow: visible !important;
      }
      #cheat-sheet-content mjx-container[display="true"],
      .printable-cheat-sheet mjx-container[display="true"] {
        display: block !important;
        margin: 12px 0 !important;
        padding: 4px 0 !important;
        line-height: normal !important;
      }
    </style>
  `;

  return unclipOverrideStyle + cleaned;
}

function unclipRenderedCheatSheetDom(containerEl) {
  if (!containerEl) return;
  const view = containerEl.ownerDocument && containerEl.ownerDocument.defaultView ? containerEl.ownerDocument.defaultView : window;
  containerEl.style.setProperty("height", "auto", "important");
  containerEl.style.setProperty("max-height", "none", "important");
  containerEl.style.setProperty("overflow", "visible", "important");
  containerEl.style.setProperty("overflow-x", "visible", "important");
  containerEl.style.setProperty("overflow-y", "visible", "important");

  const allNodes = containerEl.querySelectorAll("*");
  allNodes.forEach(el => {
    const tag = el.tagName ? el.tagName.toLowerCase() : "";
    if (tag === "style" || tag === "script" || tag === "svg" || tag === "path" || tag.startsWith("mjx-")) return;
    if (el.closest && el.closest("mjx-container, svg")) return;
    if (!el.style) return;

    const cs = view && typeof view.getComputedStyle === "function" ? view.getComputedStyle(el) : null;
    el.style.setProperty("box-sizing", "border-box", "important");
    el.style.setProperty("max-width", "100%", "important");
    el.style.setProperty("min-width", "0", "important");
    el.style.setProperty("white-space", "normal", "important");
    el.style.setProperty("word-break", "normal", "important");
    el.style.setProperty("overflow-wrap", "break-word", "important");
    el.style.setProperty("max-height", "none", "important");
    el.style.setProperty("overflow", "visible", "important");
    el.style.setProperty("overflow-x", "visible", "important");
    el.style.setProperty("overflow-y", "visible", "important");
    el.style.setProperty("-webkit-line-clamp", "unset", "important");
    el.style.setProperty("text-overflow", "clip", "important");

    if (el.style.aspectRatio || (cs && cs.aspectRatio && cs.aspectRatio !== "auto")) {
      el.style.setProperty("aspect-ratio", "auto", "important");
    }
    if (cs && cs.display === "-webkit-box") {
      el.style.setProperty("display", "block", "important");
    }

    // Remove any fixed height on content boxes (>16px tall) so tall MathJax fractions or multi-line formulas are never sliced off
    const inlineH = (el.style.height || "").trim();
    const isDecorativeThinBar = (tag === "hr") || (el.childNodes.length === 0 && cs && parseFloat(cs.height) <= 16);
    if (!isDecorativeThinBar) {
      if (inlineH && inlineH !== "auto") {
        el.style.setProperty("height", "auto", "important");
      } else if (cs && cs.height && cs.height !== "auto" && el.scrollHeight > el.clientHeight + 2 && el.clientHeight > 16) {
        el.style.setProperty("height", "auto", "important");
        el.style.setProperty("min-height", "0", "important");
      }
    }

    // Relax cramped 4+ column grids so every formula card has generous horizontal room without awkward orphan columns
    if (cs && (cs.display === "grid" || cs.display === "inline-grid")) {
      el.style.setProperty("grid-auto-rows", "auto", "important");
      const tracks = (cs.gridTemplateColumns || "").trim().split(/\s+/).filter(t => t && t !== "none");
      if (tracks.length >= 4) {
        const minTrackPx = Math.min(...tracks.map(t => parseFloat(t) || 9999));
        if (minTrackPx < 360) {
          const childCount = el.children ? el.children.length : 0;
          if (childCount === 4) {
            el.style.setProperty("grid-template-columns", "repeat(2, minmax(0, 1fr))", "important");
          } else {
            el.style.setProperty("grid-template-columns", "repeat(auto-fit, minmax(360px, 1fr))", "important");
          }
        }
      }
    }

    // Give cards containing MathJax formulas enough vertical breathing room so fractions never touch borders
    if ((tag === "div" || tag === "li" || tag === "p") && el.querySelector && el.querySelector(":scope > mjx-container, :scope > p > mjx-container")) {
      const lh = cs ? parseFloat(cs.lineHeight) : NaN;
      const fs = cs ? parseFloat(cs.fontSize) : 14;
      if (!Number.isNaN(lh) && !Number.isNaN(fs) && lh < fs * 1.55) {
        el.style.setProperty("line-height", "1.65", "important");
      }
    }
  });
}

function prepareAndFitMathJaxEquations(containerEl, isExportClone = false) {
  if (!containerEl) return;
  const view = containerEl.ownerDocument && containerEl.ownerDocument.defaultView ? containerEl.ownerDocument.defaultView : window;

  if (isExportClone) {
    // Remove MathJax's hidden screen-reader MathML layer — html2canvas renames custom elements
    // (<mjx-assistive-mml> -> <html2canvascustomelement>) and ignores `clip: rect(1px,...)`,
    // which otherwise renders duplicate MathML visibly on top of the equation.
    containerEl.querySelectorAll("mjx-assistive-mml").forEach(mml => mml.remove());
    containerEl.querySelectorAll("html2canvascustomelement").forEach(ce => {
      if (!ce.querySelector("svg") && (ce.querySelector("math") || ce.getAttribute("unselectable") === "on")) {
        ce.remove();
      }
    });
  }

  // Note: html2canvas 1.4.1 renames every custom element (<mjx-container>) to <html2canvascustomelement>
  // while preserving its class="MathJax" and jax="SVG"/"CHTML" attributes!
  const mjxSelector = 'mjx-container, html2canvascustomelement.MathJax, html2canvascustomelement[jax]';
  containerEl.querySelectorAll(mjxSelector).forEach(mjx => {
    if (!mjx.isConnected) return;
    const isDisplayBlock = mjx.getAttribute("display") === "true";
    mjx.style.setProperty("position", "relative", "important");
    mjx.style.setProperty("overflow", "visible", "important");
    mjx.style.setProperty("max-width", "100%", "important");
    mjx.style.setProperty("height", "auto", "important");
    mjx.style.setProperty("line-height", "normal", "important");

    if (isDisplayBlock) {
      mjx.style.setProperty("display", "block", "important");
      mjx.style.setProperty("margin", "10px 0", "important");
      mjx.style.setProperty("padding", "4px 0", "important");
    } else {
      mjx.style.setProperty("display", "inline-block", "important");
      mjx.style.setProperty("vertical-align", "middle", "important");
    }

    // Measure nearest block parent's usable inner width
    let host = mjx.parentElement;
    while (host && host !== containerEl) {
      const hcs = view.getComputedStyle(host);
      if (hcs && hcs.display !== "inline") break;
      host = host.parentElement;
    }
    let availW = 0;
    if (host) {
      const hcs = view.getComputedStyle(host);
      const padL = parseFloat(hcs.paddingLeft) || 0;
      const padR = parseFloat(hcs.paddingRight) || 0;
      const hostRect = host.getBoundingClientRect();
      availW = Math.max(80, Math.floor(hostRect.width - padL - padR - 8));
    }

    const svg = mjx.querySelector("svg");
    if (svg) {
      svg.style.setProperty("display", "inline-block", "important");
      svg.style.setProperty("vertical-align", "middle", "important");
      // Clear previous manual sizing before measuring natural SVG bounds
      const prevStyleW = svg.style.width;
      const prevStyleH = svg.style.height;
      if (!isExportClone) {
        svg.style.removeProperty("width");
        svg.style.removeProperty("height");
      }
      const svgRect = svg.getBoundingClientRect();
      let finalW = svgRect.width;
      let finalH = svgRect.height;

      if (finalW > 0 && finalH > 0) {
        if (availW > 80 && finalW > availW) {
          const ratio = availW / finalW;
          finalW = Math.floor(availW);
          finalH = Math.ceil(finalH * ratio);
          svg.style.setProperty("width", `${finalW}px`, "important");
          svg.style.setProperty("height", `${finalH}px`, "important");
        } else if (isExportClone) {
          finalW = Math.ceil(finalW);
          finalH = Math.ceil(finalH);
          svg.style.setProperty("width", `${finalW}px`, "important");
          svg.style.setProperty("height", `${finalH}px`, "important");
        } else if (prevStyleW && prevStyleH) {
          svg.style.width = prevStyleW;
          svg.style.height = prevStyleH;
        }

        if (isExportClone) {
          // Resolve `currentColor` to concrete RGB ink so standalone SVG rasterization in html2canvas never turns invisible black!
          const mjxCs = view.getComputedStyle(mjx);
          const inkColor = (mjxCs && mjxCs.color && mjxCs.color !== "rgba(0, 0, 0, 0)") ? mjxCs.color : "#e2e8f0";

          // Build a clean 4x-resolution self-contained SVG data URI and replace <mjx-container>/<html2canvascustomelement> with an <img>.
          // html2canvas lays out inline <img> elements natively alongside text with zero line-break or baseline overlap bugs!
          const svgClone = svg.cloneNode(true);
          svgClone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
          svgClone.setAttribute("width", String(Math.max(1, Math.round(finalW * 3))));
          svgClone.setAttribute("height", String(Math.max(1, Math.round(finalH * 3))));
          svgClone.setAttribute("fill", inkColor);
          svgClone.removeAttribute("style");
          svgClone.querySelectorAll("[fill='currentColor']").forEach(n => n.setAttribute("fill", inkColor));
          svgClone.querySelectorAll("[stroke='currentColor']").forEach(n => n.setAttribute("stroke", inkColor));

          try {
            const svgMarkup = new XMLSerializer().serializeToString(svgClone);
            const dataUri = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgMarkup);
            const img = containerEl.ownerDocument.createElement("img");
            img.src = dataUri;
            img.alt = "";
            img.width = finalW;
            img.height = finalH;
            if (isDisplayBlock) {
              img.style.cssText = `display:block !important; width:${finalW}px !important; height:${finalH}px !important; max-width:100% !important; margin:10px auto !important; border:none !important; background:transparent !important;`;
            } else {
              img.style.cssText = `display:inline-block !important; width:${finalW}px !important; height:${finalH}px !important; max-width:100% !important; vertical-align:middle !important; margin:0 2px !important; border:none !important; background:transparent !important;`;
            }
            mjx.parentNode.replaceChild(img, mjx);
          } catch (_) {
            svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
            svg.setAttribute("width", String(finalW));
            svg.setAttribute("height", String(finalH));
            svg.setAttribute("fill", inkColor);
            svg.style.setProperty("color", inkColor, "important");
            svg.style.setProperty("max-width", "100%", "important");
            svg.style.setProperty("overflow", "visible", "important");
            svg.querySelectorAll("[fill='currentColor']").forEach(n => n.setAttribute("fill", inkColor));
            svg.querySelectorAll("[stroke='currentColor']").forEach(n => n.setAttribute("stroke", inkColor));
          }
        }
      }
    } else if (availW > 80) {
      // Fallback for CHTML MathJax if SVG script failed to load
      const mjxRect = mjx.getBoundingClientRect();
      if (mjxRect.width > availW && mjxRect.width > 0) {
        const shrinkPct = Math.max(40, Math.floor((availW / mjxRect.width) * 95));
        mjx.style.setProperty("font-size", `${shrinkPct}%`, "important");
      }
    }
  });
}

function renderCheatSheetResult(area, htmlContent) {
  const safeHtml = sanitizeAndUnclipCheatSheetHtml(htmlContent);
  area.className = "ai-response-area fade-in";
  area.innerHTML = `
      <div class="no-print" style="margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; border-bottom: 1px dashed rgba(255,255,255,0.2); padding-bottom: 12px;">
        <h3 style="color: var(--accent); margin: 0;">AI Generated Cheat Sheet</h3>
        <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 8px;">
          <button id="save-cheatsheet-img-btn" class="btn-primary" onclick="window.downloadCheatSheetImage()" style="padding: 6px 16px; font-size: 0.9rem;">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" style="width: 16px; height: 16px; display: inline-block; vertical-align: middle; margin-right: 6px;">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            Save HD Image (PNG)
          </button>
          <button id="save-cheatsheet-pdf-btn" onclick="window.downloadCheatSheetPdf()" style="padding: 6px 14px; font-size: 0.9rem; background: rgba(56, 189, 248, 0.12); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.45); border-radius: 6px; cursor: pointer; font-weight: 600;">
            Save Vector PDF
          </button>
        </div>
      </div>
      <div id="cheat-sheet-content" style="background: #0b1120; padding: 24px; border-radius: 8px; color: var(--text-primary); border: 1px solid var(--border); box-shadow: 0 4px 6px -1px rgba(0,0,0,0.2); height: auto; max-height: none; overflow: visible;">
        ${safeHtml}
      </div>
    `;

  const contentEl = document.getElementById("cheat-sheet-content");
  unclipRenderedCheatSheetDom(contentEl);

  // Attempt MathJax rendering if equations are present, then auto-fit equations & re-unclip
  if (window.MathJax && typeof window.MathJax.typesetPromise === "function") {
    window.MathJax.typesetPromise(contentEl ? [contentEl] : undefined).then(() => {
      if (contentEl) {
        unclipRenderedCheatSheetDom(contentEl);
        prepareAndFitMathJaxEquations(contentEl, false);
      }
    }).catch(() => {});
  } else if (window.MathJax && typeof window.MathJax.typeset === "function") {
    window.MathJax.typeset();
    if (contentEl) {
      unclipRenderedCheatSheetDom(contentEl);
      prepareAndFitMathJaxEquations(contentEl, false);
    }
  }
}

function getCheatSheetExportBasename() {
  const heading = document.querySelector("#cheat-sheet-content .cs-banner h2, #cheat-sheet-content h1, #cheat-sheet-content h2");
  const topicInput = document.getElementById("ai-custom-topic-input");
  const rawTitle = (heading?.textContent || topicInput?.value || "Graphic_CheatSheet").trim();
  const slug = rawTitle.replace(/[^a-z0-9]+/gi, "_").replace(/^_+|_+$/g, "").slice(0, 60) || "Graphic_CheatSheet";
  return `Jayastra_CheatSheet_${slug}_${Date.now()}`;
}

function canvasToBlobWithType(canvas, mimeType, quality) {
  return new Promise((resolve) => {
    const fallbackToDataUrlBlob = () => {
      try {
        const dataUrl = canvas.toDataURL(mimeType, quality);
        if (!dataUrl || dataUrl.length < 100 || dataUrl === "data:,") {
          resolve(null);
          return;
        }
        const parts = dataUrl.split(",");
        const mimeMatch = parts[0].match(/:(.*?);/);
        const resolvedMime = mimeMatch ? mimeMatch[1] : mimeType;
        const binStr = atob(parts[1]);
        const len = binStr.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) bytes[i] = binStr.charCodeAt(i);
        resolve(new Blob([bytes], { type: resolvedMime }));
      } catch (_) {
        resolve(null);
      }
    };

    if (typeof canvas.toBlob === "function") {
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          fallbackToDataUrlBlob();
        }
      }, 15000);
      try {
        canvas.toBlob((blob) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          if (blob && blob.size > 0) {
            resolve(blob);
          } else {
            fallbackToDataUrlBlob();
          }
        }, mimeType, quality);
      } catch (_) {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          fallbackToDataUrlBlob();
        }
      }
    } else {
      fallbackToDataUrlBlob();
    }
  });
}

function isCanvasVisiblyBlank(canvas) {
  if (!canvas || canvas.width < 2 || canvas.height < 2) return true;
  try {
    const probeW = Math.min(160, canvas.width);
    const probeH = Math.min(160, canvas.height);
    const probe = document.createElement("canvas");
    probe.width = probeW;
    probe.height = probeH;
    const pctx = probe.getContext("2d", { willReadFrequently: true });
    if (!pctx) return false;
    pctx.drawImage(canvas, 0, 0, probeW, probeH);
    const data = pctx.getImageData(0, 0, probeW, probeH).data;
    let nonTransparent = 0;
    let firstR = -1, firstG = -1, firstB = -1;
    let variedPixels = 0;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
      if (a > 8) {
        nonTransparent++;
        if (firstR === -1) {
          firstR = r; firstG = g; firstB = b;
        } else if (Math.abs(r - firstR) + Math.abs(g - firstG) + Math.abs(b - firstB) > 18) {
          variedPixels++;
          if (variedPixels >= 12) return false;
        }
      }
    }
    return nonTransparent === 0 || variedPixels < 12;
  } catch (_) {
    return false;
  }
}

function stripUnsupportedHtml2CanvasColors(cssText) {
  if (!cssText || !/(?:color-mix|oklch|oklab|lch|lab|color)\s*\(/i.test(cssText)) return cssText;
  const fnRe = /\b(?:color-mix|oklch|oklab|lch|lab|color)\s*\(/gi;
  let result = "";
  let lastIdx = 0;
  let match;
  while ((match = fnRe.exec(cssText)) !== null) {
    result += cssText.slice(lastIdx, match.index);
    let depth = 1;
    let i = fnRe.lastIndex;
    while (i < cssText.length && depth > 0) {
      if (cssText[i] === "(") depth++;
      else if (cssText[i] === ")") depth--;
      i++;
    }
    result += "rgba(56, 189, 248, 0.25)";
    lastIdx = i;
    fnRe.lastIndex = i;
  }
  result += cssText.slice(lastIdx);
  return result;
}

function triggerDownloadUrl(url, filename) {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  if (url.startsWith("blob:")) {
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
}

window.downloadCheatSheetPdf = async function() {
  const content = document.getElementById("cheat-sheet-content");
  if (!content) return;

  const pdfBtn = document.getElementById("save-cheatsheet-pdf-btn");
  const originalText = pdfBtn ? pdfBtn.textContent : "";
  if (pdfBtn) {
    pdfBtn.disabled = true;
    pdfBtn.textContent = "Preparing PDF...";
  }

  const prevTitle = document.title;
  try {
    unclipRenderedCheatSheetDom(content);
    if (window.MathJax && typeof window.MathJax.typesetPromise === "function") {
      try { await window.MathJax.typesetPromise([content]); } catch (_) {}
    }
    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch (_) {}
    }
    document.title = getCheatSheetExportBasename();
    const restoreTitle = () => {
      document.title = prevTitle;
      window.removeEventListener("afterprint", restoreTitle);
    };
    window.addEventListener("afterprint", restoreTitle);
    setTimeout(restoreTitle, 3000);
    window.print();
  } finally {
    if (pdfBtn) {
      pdfBtn.disabled = false;
      pdfBtn.textContent = originalText;
    }
  }
};

function buildFallbackGraphicCheatSheetHtml(topic) {
  const safeTopic = (topic || "Defence Master Reference").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const lower = (topic || "").toLowerCase();
  const isMathOrPhysics = /\b(math|maths|physics|formula|formulae|afcat|nda|cds|numerical|mensuration|algebra|trigonometry|optics|motion|electricity)\b/i.test(lower);

  const baseStyles = `
    <style>
      .printable-cheat-sheet {
        background: #0b1120;
        color: #e2e8f0;
        font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
        padding: 24px;
        border-radius: 12px;
        max-width: 100%;
        height: auto;
        overflow: visible;
        overflow-wrap: break-word;
      }
      .cs-banner {
        background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0c4a6e 100%);
        border: 1px solid #38bdf8;
        border-radius: 10px;
        padding: 18px 22px;
        margin-bottom: 22px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 12px;
      }
      .cs-banner h2 {
        margin: 0;
        font-size: 1.45rem;
        color: #38bdf8;
        text-transform: uppercase;
        letter-spacing: 1px;
      }
      .cs-badge {
        background: rgba(56, 189, 248, 0.15);
        border: 1px solid #38bdf8;
        color: #7dd3fc;
        font-size: 0.75rem;
        font-weight: 700;
        padding: 4px 10px;
        border-radius: 999px;
        letter-spacing: 0.8px;
      }
      .cs-section-title {
        font-size: 1.15rem;
        font-weight: 800;
        color: #fbbf24;
        margin: 22px 0 12px;
        padding-bottom: 6px;
        border-bottom: 2px solid rgba(251, 191, 36, 0.35);
        text-transform: uppercase;
        letter-spacing: 0.8px;
      }
      .cs-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
        gap: 16px;
      }
      .cs-card {
        background: #111827;
        border-radius: 10px;
        padding: 16px;
        border: 1px solid #1f2937;
        border-top: 3px solid #38bdf8;
        height: auto;
        overflow: visible;
      }
      .cs-card.amber { border-top-color: #f59e0b; }
      .cs-card.emerald { border-top-color: #10b981; }
      .cs-card.rose { border-top-color: #f43f5e; }
      .cs-card.violet { border-top-color: #8b5cf6; }
      .cs-card h4 {
        margin: 0 0 10px;
        font-size: 1rem;
        color: #f8fafc;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .cs-card ul {
        margin: 0;
        padding-left: 18px;
        color: #cbd5e1;
        font-size: 0.88rem;
        line-height: 1.65;
      }
      .cs-card li { margin-bottom: 6px; }
      .cs-card strong { color: #38bdf8; }
      .cs-card.amber strong { color: #fbbf24; }
      .cs-card.emerald strong { color: #34d399; }
      .cs-card.rose strong { color: #fb7185; }
      .cs-card.violet strong { color: #a78bfa; }
    </style>
  `;

  if (isMathOrPhysics) {
    return `${baseStyles}
    <div class="printable-cheat-sheet">
      <div class="cs-banner">
        <div>
          <h2>${safeTopic}</h2>
          <div style="color:#94a3b8;font-size:0.85rem;margin-top:4px;">Complete Master Formulae Reference — AFCAT / CDS / NDA High-Yield Sheet</div>
        </div>
        <span class="cs-badge">MASTER CHEAT SHEET</span>
      </div>

      <div class="cs-section-title">Part I — AFCAT Mathematics Master Formulae</div>
      <div class="cs-grid">
        <div class="cs-card">
          <h4>1. Speed, Time &amp; Distance</h4>
          <ul>
            <li><strong>Core Relation:</strong> \\( \\text{Speed} = \\frac{\\text{Distance}}{\\text{Time}} \\), \\( 1\\text{ m/s} = \\frac{18}{5}\\text{ km/hr} \\), \\( 1\\text{ km/hr} = \\frac{5}{18}\\text{ m/s} \\)</li>
            <li><strong>Average Speed (Equal Distances):</strong> \\( S_{\\text{avg}} = \\frac{2xy}{x + y} \\) (for 2 equal parts); \\( \\frac{3xyz}{xy + yz + zx} \\) (for 3 equal parts)</li>
            <li><strong>Relative Speed:</strong> Same direction \\( = |u - v| \\); Opposite direction \\( = (u + v) \\)</li>
            <li><strong>Trains:</strong> Time to cross pole/man \\( = \\frac{L}{v} \\); platform/bridge of length \\( P \\): \\( t = \\frac{L + P}{v} \\); two trains \\( L_1, L_2 \\): \\( t = \\frac{L_1 + L_2}{v_{\\text{rel}}} \\)</li>
            <li><strong>Boats &amp; Streams:</strong> Downstream \\( D = u + v \\), Upstream \\( U = u - v \\); Still water speed \\( u = \\frac{D + U}{2} \\), Stream speed \\( v = \\frac{D - U}{2} \\)</li>
          </ul>
        </div>

        <div class="cs-card amber">
          <h4>2. Time, Work &amp; Pipes</h4>
          <ul>
            <li><strong>Combined Work:</strong> If \\( A \\) takes \\( x \\) days &amp; \\( B \\) takes \\( y \\) days, together \\( = \\frac{xy}{x + y} \\) days</li>
            <li><strong>Three Workers:</strong> \\( A, B, C \\) together \\( = \\frac{xyz}{xy + yz + zx} \\) days</li>
            <li><strong>MDH Chain Rule:</strong> \\( \\frac{M_1 D_1 H_1 E_1}{W_1} = \\frac{M_2 D_2 H_2 E_2}{W_2} \\)</li>
            <li><strong>Pipes &amp; Cisterns:</strong> Inlet fills in \\( x \\) hr, Outlet empties in \\( y \\) hr \\( \\Rightarrow T_{\\text{net}} = \\frac{xy}{y - x} \\) hr</li>
            <li><strong>Wage Division:</strong> Wages are shared in the ratio of work done (or efficiency \\( E_A : E_B = \\frac{1}{t_A} : \\frac{1}{t_B} \\))</li>
          </ul>
        </div>

        <div class="cs-card emerald">
          <h4>3. Percentage, Profit, Loss &amp; Discount</h4>
          <ul>
            <li><strong>Successive Change:</strong> Net \\( \\% = \\left(a + b + \\frac{ab}{100}\\right)\\% \\)</li>
            <li><strong>Profit / Loss:</strong> \\( P\\% = \\frac{\\text{SP} - \\text{CP}}{\\text{CP}} \\times 100 \\), \\( \\text{SP} = \\text{CP}\\left(1 \\pm \\frac{r}{100}\\right) \\)</li>
            <li><strong>Markup &amp; Discount:</strong> \\( \\frac{\\text{CP}}{\\text{MP}} = \\frac{100 - D\\%}{100 + P\\%} \\)</li>
            <li><strong>Dishonest Dealer:</strong> Selling at CP using false weight \\( w \\) instead of \\( W \\): \\( \\text{Gain}\\% = \\frac{W - w}{w} \\times 100 \\)</li>
            <li><strong>Equal SP (One +x%, One -x%):</strong> Always results in Net Loss \\( = \\frac{x^2}{100}\\% \\)</li>
          </ul>
        </div>

        <div class="cs-card rose">
          <h4>4. Simple &amp; Compound Interest</h4>
          <ul>
            <li><strong>Simple Interest:</strong> \\( \\text{SI} = \\frac{P \\cdot R \\cdot T}{100} \\), Amount \\( A = P + \\text{SI} \\)</li>
            <li><strong>Compound Interest:</strong> \\( A = P\\left(1 + \\frac{R}{100}\\right)^n \\), \\( \\text{CI} = A - P \\)</li>
            <li><strong>Half-Yearly / Quarterly:</strong> Rate \\( = R/2, Time = 2n \\) (Half-yearly); Rate \\( = R/4, Time = 4n \\) (Quarterly)</li>
            <li><strong>CI – SI Difference (2 Years):</strong> \\( \\text{CI} - \\text{SI} = P\\left(\\frac{R}{100}\\right)^2 \\)</li>
            <li><strong>CI – SI Difference (3 Years):</strong> \\( \\text{CI} - \\text{SI} = P\\left(\\frac{R}{100}\\right)^2\\left(3 + \\frac{R}{100}\\right) \\)</li>
          </ul>
        </div>

        <div class="cs-card violet">
          <h4>5. Ratio, Proportion, Mixture &amp; Alligation</h4>
          <ul>
            <li><strong>Proportions:</strong> Fourth proportional to \\( a,b,c \\) is \\( \\frac{bc}{a} \\); Mean proportional to \\( a,b \\) is \\( \\sqrt{ab} \\); Third proportional to \\( a,b \\) is \\( \\frac{b^2}{a} \\)</li>
            <li><strong>Alligation Rule:</strong> \\( \\frac{\\text{Quantity of Cheaper}}{\\text{Quantity of Dearer}} = \\frac{d - m}{m - c} \\)</li>
            <li><strong>Repeated Replacement:</strong> Remaining pure liquid after \\( n \\) operations of drawing \\( x \\) from \\( V \\): \\( Q = V\\left(1 - \\frac{x}{V}\\right)^n \\)</li>
            <li><strong>Partnership:</strong> Profit Share Ratio \\( = (C_1 \\times T_1) : (C_2 \\times T_2) \\)</li>
          </ul>
        </div>

        <div class="cs-card">
          <h4>6. Averages, Number System &amp; Progressions</h4>
          <ul>
            <li><strong>Natural Numbers:</strong> \\( \\sum_{k=1}^n k = \\frac{n(n+1)}{2} \\), \\( \\sum k^2 = \\frac{n(n+1)(2n+1)}{6} \\), \\( \\sum k^3 = \\left[\\frac{n(n+1)}{2}\\right]^2 \\)</li>
            <li><strong>HCF &amp; LCM:</strong> \\( \\text{HCF} \\times \\text{LCM} = N_1 \\times N_2 \\); \\( \\text{HCF of Fractions} = \\frac{\\text{HCF of Numerators}}{\\text{LCM of Denominators}} \\)</li>
            <li><strong>AP &amp; GP:</strong> \\( T_n^{\\text{AP}} = a + (n-1)d \\), \\( S_n^{\\text{AP}} = \\frac{n}{2}[2a + (n-1)d] \\); \\( T_n^{\\text{GP}} = ar^{n-1} \\), \\( S_n^{\\text{GP}} = \\frac{a(r^n - 1)}{r - 1} \\)</li>
            <li><strong>Average of First \\( n \\):</strong> Odd numbers \\( = n \\); Even numbers \\( = n + 1 \\)</li>
          </ul>
        </div>

        <div class="cs-card amber">
          <h4>7. 2D &amp; 3D Mensuration</h4>
          <ul>
            <li><strong>Triangle:</strong> Heron's \\( A = \\sqrt{s(s-a)(s-b)(s-c)} \\); Equilateral \\( A = \\frac{\\sqrt{3}}{4}a^2 \\), \\( h = \\frac{\\sqrt{3}}{2}a \\)</li>
            <li><strong>Circle &amp; Sector:</strong> \\( A = \\pi r^2 \\), \\( C = 2\\pi r \\), Sector Area \\( = \\frac{\\theta}{360^\\circ}\\pi r^2 \\)</li>
            <li><strong>Cylinder:</strong> \\( V = \\pi r^2 h \\), \\( \\text{CSA} = 2\\pi rh \\), \\( \\text{TSA} = 2\\pi r(r + h) \\)</li>
            <li><strong>Cone:</strong> \\( l = \\sqrt{r^2 + h^2} \\), \\( V = \\frac{1}{3}\\pi r^2 h \\), \\( \\text{CSA} = \\pi rl \\), \\( \\text{TSA} = \\pi r(l + r) \\)</li>
            <li><strong>Sphere &amp; Hemisphere:</strong> Sphere \\( V = \\frac{4}{3}\\pi r^3 \\), \\( A = 4\\pi r^2 \\); Hemisphere \\( V = \\frac{2}{3}\\pi r^3 \\), \\( \\text{TSA} = 3\\pi r^2 \\)</li>
          </ul>
        </div>

        <div class="cs-card emerald">
          <h4>8. Algebra, Trigonometry &amp; Probability</h4>
          <ul>
            <li><strong>Algebraic Identities:</strong> \\( a^3 + b^3 + c^3 - 3abc = (a+b+c)(a^2+b^2+c^2-ab-bc-ca) \\); if \\( a+b+c=0 \\Rightarrow a^3+b^3+c^3=3abc \\)</li>
            <li><strong>Reciprocal Tricks:</strong> If \\( x + \\frac{1}{x} = k \\Rightarrow x^2 + \\frac{1}{x^2} = k^2 - 2 \\) and \\( x^3 + \\frac{1}{x^3} = k^3 - 3k \\)</li>
            <li><strong>Trigonometry:</strong> \\( \\sin^2\\theta + \\cos^2\\theta = 1 \\), \\( 1 + \\tan^2\\theta = \\sec^2\\theta \\), \\( 1 + \\cot^2\\theta = \\csc^2\\theta \\)</li>
            <li><strong>Probability &amp; Clocks:</strong> \\( P(E) = \\frac{n(E)}{n(S)} \\); Clock angle \\( \\theta = \\left|30H - \\frac{11}{2}M\\right| \\)</li>
          </ul>
        </div>
      </div>

      <div class="cs-section-title">Part II — AFCAT Physics Master Formulae</div>
      <div class="cs-grid">
        <div class="cs-card rose">
          <h4>1. Kinematics &amp; Projectile Motion</h4>
          <ul>
            <li><strong>Equations of Motion:</strong> \\( v = u + at \\), \\( s = ut + \\frac{1}{2}at^2 \\), \\( v^2 - u^2 = 2as \\)</li>
            <li><strong>Distance in \\( n^{\\text{th}} \\) Second:</strong> \\( s_n = u + \\frac{a}{2}(2n - 1) \\)</li>
            <li><strong>Projectile Time of Flight:</strong> \\( T = \\frac{2u\\sin\\theta}{g} \\)</li>
            <li><strong>Max Height &amp; Range:</strong> \\( H_{\\max} = \\frac{u^2\\sin^2\\theta}{2g} \\), \\( R = \\frac{u^2\\sin 2\\theta}{g} \\) (Max range at \\( \\theta = 45^\\circ \\))</li>
          </ul>
        </div>

        <div class="cs-card violet">
          <h4>2. Newton's Laws, Impulse &amp; Friction</h4>
          <ul>
            <li><strong>Momentum &amp; Force:</strong> \\( p = mv \\), \\( F = \\frac{dp}{dt} = ma \\)</li>
            <li><strong>Impulse:</strong> \\( J = F \\cdot \\Delta t = \\Delta p = m(v - u) \\)</li>
            <li><strong>Conservation of Momentum:</strong> \\( m_1 u_1 + m_2 u_2 = m_1 v_1 + m_2 v_2 \\); Recoil velocity \\( V = -\\frac{mv}{M} \\)</li>
            <li><strong>Friction &amp; Circular Motion:</strong> \\( f_s \\le \\mu_s N \\); Centripetal force \\( F_c = \\frac{mv^2}{r} = m\\omega^2 r \\); Banking \\( \\tan\\theta = \\frac{v^2}{rg} \\)</li>
          </ul>
        </div>

        <div class="cs-card">
          <h4>3. Work, Energy, Power &amp; Collisions</h4>
          <ul>
            <li><strong>Work Done:</strong> \\( W = \\vec{F} \\cdot \\vec{s} = Fs\\cos\\theta \\)</li>
            <li><strong>Kinetic &amp; Potential Energy:</strong> \\( K = \\frac{1}{2}mv^2 = \\frac{p^2}{2m} \\); Gravitational \\( U = mgh \\); Spring \\( U = \\frac{1}{2}kx^2 \\)</li>
            <li><strong>Power:</strong> \\( P = \\frac{W}{t} = \\vec{F} \\cdot \\vec{v} \\); \\( 1\\text{ HP} = 746\\text{ W} \\), \\( 1\\text{ kWh} = 3.6 \\times 10^6\\text{ J} \\)</li>
            <li><strong>Coefficient of Restitution:</strong> \\( e = \\frac{v_2 - v_1}{u_1 - u_2} \\) (Elastic \\( e=1 \\), Perfectly Inelastic \\( e=0 \\))</li>
          </ul>
        </div>

        <div class="cs-card amber">
          <h4>4. Gravitation &amp; Properties of Matter</h4>
          <ul>
            <li><strong>Universal Gravitation:</strong> \\( F = \\frac{G m_1 m_2}{r^2} \\), \\( g = \\frac{GM}{R^2} \\)</li>
            <li><strong>Variation of \\( g \\):</strong> Altitude \\( g_h \\approx g\\left(1 - \\frac{2h}{R}\\right) \\); Depth \\( g_d = g\\left(1 - \\frac{d}{R}\\right) \\)</li>
            <li><strong>Escape &amp; Orbital Velocity:</strong> \\( v_e = \\sqrt{2gR} = \\sqrt{\\frac{2GM}{R}} = \\sqrt{2}\\,v_o \\approx 11.2\\text{ km/s} \\); \\( T^2 \\propto r^3 \\)</li>
            <li><strong>Elasticity &amp; Fluids:</strong> \\( Y = \\frac{FL}{A\\Delta L} \\); Pressure \\( P = P_0 + \\rho gh \\); Continuity \\( A_1 v_1 = A_2 v_2 \\); Stokes \\( F = 6\\pi\\eta rv \\)</li>
          </ul>
        </div>

        <div class="cs-card emerald">
          <h4>5. Heat, Thermodynamics &amp; SHM / Waves</h4>
          <ul>
            <li><strong>Temperature Scales:</strong> \\( \\frac{C}{5} = \\frac{F - 32}{9} = \\frac{K - 273.15}{5} \\)</li>
            <li><strong>Calorimetry:</strong> Sensible heat \\( Q = mc\\Delta T \\); Latent heat \\( Q = mL \\)</li>
            <li><strong>Gas Laws &amp; 1st Law:</strong> \\( PV = nRT \\), \\( \\Delta Q = \\Delta U + \\Delta W \\); Carnot efficiency \\( \\eta = 1 - \\frac{T_C}{T_H} \\)</li>
            <li><strong>SHM &amp; Waves:</strong> Simple Pendulum \\( T = 2\\pi\\sqrt{\\frac{L}{g}} \\); Spring \\( T = 2\\pi\\sqrt{\\frac{m}{k}} \\); Wave speed \\( v = f\\lambda \\)</li>
          </ul>
        </div>

        <div class="cs-card rose">
          <h4>6. Optics (Reflection, Refraction &amp; Lenses)</h4>
          <ul>
            <li><strong>Mirror Formula:</strong> \\( \\frac{1}{v} + \\frac{1}{u} = \\frac{1}{f} = \\frac{2}{R} \\), Magnification \\( m = -\\frac{v}{u} \\)</li>
            <li><strong>Snell's Law &amp; TIR:</strong> \\( n = \\frac{\\sin i}{\\sin r} = \\frac{c}{v} \\); Critical angle \\( \\sin i_c = \\frac{1}{n} \\); Apparent depth \\( d_{\\text{app}} = \\frac{d_{\\text{real}}}{n} \\)</li>
            <li><strong>Lens Formula &amp; Power:</strong> \\( \\frac{1}{v} - \\frac{1}{u} = \\frac{1}{f} \\), \\( m = \\frac{v}{u} \\), Power \\( P = \\frac{1}{f(\\text{m})}\\text{ Dioptre} \\)</li>
            <li><strong>Lens Maker's &amp; Prism:</strong> \\( \\frac{1}{f} = (n - 1)\\left(\\frac{1}{R_1} - \\frac{1}{R_2}\\right) \\); Combined \\( P = P_1 + P_2 \\)</li>
          </ul>
        </div>

        <div class="cs-card violet">
          <h4>7. Electricity, Magnetism &amp; Modern Physics</h4>
          <ul>
            <li><strong>Ohm's Law &amp; Resistance:</strong> \\( V = IR \\), \\( R = \\rho\\frac{L}{A} \\); Series \\( R_s = \\sum R_i \\); Parallel \\( \\frac{1}{R_p} = \\sum \\frac{1}{R_i} \\)</li>
            <li><strong>Joule's Heating &amp; Power:</strong> \\( H = I^2 Rt = \\frac{V^2}{R}t = VIt \\); Electric Power \\( P = VI = I^2 R = \\frac{V^2}{R} \\)</li>
            <li><strong>Magnetism &amp; Transformer:</strong> Lorentz force \\( F = qvB\\sin\\theta \\), Wire \\( F = BIL\\sin\\theta \\); Transformer \\( \\frac{V_s}{V_p} = \\frac{N_s}{N_p} = \\frac{I_p}{I_s} \\)</li>
            <li><strong>Modern Physics:</strong> Photon \\( E = hf = \\frac{hc}{\\lambda} \\); Photoelectric \\( hf = \\phi_0 + K_{\\max} \\); de Broglie \\( \\lambda = \\frac{h}{mv} \\); Mass-Energy \\( E = \\Delta m c^2 \\)</li>
          </ul>
        </div>
      </div>
    </div>
    <!-- CHEAT_SHEET_COMPLETE -->`;
  }

  return `${baseStyles}
  <div class="printable-cheat-sheet">
    <div class="cs-banner">
      <div>
        <h2>${safeTopic}</h2>
        <div style="color:#94a3b8;font-size:0.85rem;margin-top:4px;">High-Yield Defence Examination Graphic Cheat Sheet</div>
      </div>
      <span class="cs-badge">TACTICAL REFERENCE</span>
    </div>
    <div class="cs-grid">
      <div class="cs-card">
        <h4>Core Concepts &amp; Overview</h4>
        <ul>
          <li><strong>Topic:</strong> ${safeTopic}</li>
          <li><strong>Exam Relevance:</strong> High-yield direct factual and conceptual questions in AFCAT, CDS, and NDA.</li>
          <li><strong>Key Focus:</strong> Definitions, classification, constitutional/scientific/strategic parameters, and chronological milestones.</li>
        </ul>
      </div>
    </div>
  </div>
  <!-- CHEAT_SHEET_COMPLETE -->`;
}

async function triggerAiCheatSheetGeneration(topic) {

  const area = document.getElementById("ai-result-area");

  area.style.display = "block";

  area.className = "ai-response-area fade-in";

  const updateProgressUi = (statusTitle, statusSub) => {
    area.innerHTML = `
      <div style="text-align: center; padding: 32px 20px;">
        <div class="cbt-spinner" style="border-color: var(--accent); border-top-color: transparent; width: 44px; height: 44px; border-width: 4px; margin: 0 auto 16px;"></div>
        <p style="color: var(--accent); font-family: var(--font-logo); font-weight: 700; font-size: 1.05rem; letter-spacing: 0.5px;">${statusTitle}</p>
        <p style="color: var(--text-muted); font-size: 0.9rem; margin-top: 6px;">${statusSub}</p>
      </div>
    `;
  };

  updateProgressUi(
    "DESIGNING COMPLETE GRAPHIC CHEAT SHEET...",
    `Formulating exhaustive visual layout for "${topic}" (taking time to generate 100% complete content)...`
  );

  const prompt = `You are a Graphic Designer and Military Educator.

The user wants a COMPLETE, EXHAUSTIVE "Cheat Sheet" for the topic: "${topic}".

Generate a standalone HTML output that represents a highly visual, printable "Graphic Cheat Sheet".

STRICT RULES:

1. ONLY return raw HTML. Do not wrap it in markdown code blocks (\`\`\`html).

2. The entire cheat sheet MUST be wrapped in a <div class="printable-cheat-sheet" style="max-width: 100%; height: auto; overflow: visible; overflow-wrap: break-word;">.

3. CRITICAL: Define all CSS classes in a <style> block at the top instead of repeating inline styles on every element. This saves tokens. Ensure it is mobile-responsive by using flex-wrap or responsive CSS grid where necessary.

4. The theme MUST be Dark Mode (light text on dark backgrounds) matching a sleek, modern cyber/military aesthetic.

5. Use CSS Grid or Flexbox to organize the data into distinct, colorful "boxes" or "cards" (e.g., cyan, amber, emerald, rose, violet borders and badges).

6. BE 100% EXHAUSTIVE AND COMPREHENSIVE. Do NOT omit any important formulas, commands, formations, dates, or facts. Provide a complete master reference. You MUST ALWAYS list EVERY SINGLE item in the requested category. NEVER summarize or sample just a few (like 3 or 4 out of 7). CRITICAL: NEVER use placeholders like "<!-- list continues -->" or "...". You must output the actual complete HTML code and data for ALL items from first to last.

7. MATHEMATICAL FORMATTING: Use LaTeX math syntax (\\( ... \\) for inline math and \\[ ... \\] for block equations, as MathJax is enabled) ONLY when the topic genuinely involves mathematics, physics, chemistry, or quantitative formulas (never use HTML character entities like &sub1; or &supx;, and always wrap English words inside formulas with \\text{...}). Keep each distinct formula concise or place multiple formulas on separate lines (<br> or separate <p>/<div> rows) rather than cramming multiple long equations into one single unbreakable \\( ... \\) span. NEVER write raw \\% in plain HTML text outside LaTeX delimiters (use plain % outside math mode, and \\% only inside \\( ... \\)). For non-mathematical topics (current affairs, trade summits, diplomacy, polity, history, geography), do NOT invent decorative pseudo-math equations — present facts using crisp bullets, tables, or structured cards instead.

8. CRITICAL FACTUAL ACCURACY & ZERO FABRICATION: You are an authoritative defence & civil services educator. Use 100% verified, real-world facts grounded in the provided verified context and live search results. NEVER invent treaty names, accord names, declarations, funding frameworks, meetings, dates, numbers, or armaments. If an initiative was launched at an earlier summit (e.g., 2023 New Delhi G20) and was NOT newly signed at the requested event, do NOT list it as a new deliverable of the requested event. Clearly distinguish between an Interim Agreement / Joint Statement, an Executive Initiative, a Plurilateral Partnership, and a ratified Treaty. If a specific detail is not verified, omit it cleanly rather than guessing.

9. STRICT TOPIC SCOPE & 100% EXHAUSTIVE COVERAGE (LEAVE NOTHING OUT): Include ONLY sections directly relevant to "${topic}". NEVER append unrelated sections (such as an Indian Defense Hardware Baseline inside a trade/summit/polity cheat sheet). Within "${topic}", you MUST present EVERY SINGLE verified item, declaration, presidency handover, bilateral/multilateral deal, alliance, sideline bilateral meeting, initiative/proposal, signatory, date, and figure from the verified context and live search—LEAVE NOTHING OUT and NEVER skip or merge distinct initiatives (for example, for G20 Miami include the Doral Declaration & 2027 UK Presidency handover, Interim India–US BTA, 1st ACITI Summit, India–Canada CEPA & India–UK/sideline bilaterals, AND every Indian initiative including G20 DEEP, FAIR, FAST, Clean Cooking, Grid Equipment Supply Chain, Critical Mineral Recycling Centres, AI Compute Access, and Start-up Innovation Fund; for Indian Army Commands include all 6 Operational Commands + ARTRAC + ANC & SFC). Distinguish accurately between a "bilateral trade target" vs. "financial commitment" and between "proposed/unveiled" vs. "signed/ratified".

10. CLEAN CARD & BOX TEXT FITTING (NO OVERFLOW OR BROKEN WORDS): NEVER set fixed height, max-height, aspect-ratio, overflow: hidden, overflow-x: auto, or line-clamp on .printable-cheat-sheet, grids, sections, cards, or formula boxes. Use at most 2–3 responsive columns (e.g., grid-template-columns: repeat(auto-fit, minmax(360px, 1fr))) so every formula card has ample horizontal width and generous vertical padding (padding: 14px 16px; line-height: 1.7;) and NEVER cramps or slices off equations. ALWAYS apply box-sizing: border-box; max-width: 100%; min-width: 0; white-space: normal; word-break: normal; overflow-wrap: break-word; on all cards, rows, boxes, badges, and text elements so EVERY piece of text wraps cleanly inside its allotted box and NEVER overflows horizontally across neighboring cards. NEVER use white-space: nowrap on multi-word detail rows, status bars, or descriptions. Allow card headers to flex-wrap: wrap; gap: 8px; and keep badge labels short (1–3 words). Include a large Title banner at the top.

11. COMPLETION MARKER: When you have completely finished generating every single card, section, and closing </div> tag of the cheat sheet, output the exact HTML comment <!-- CHEAT_SHEET_COMPLETE --> at the very end.`;

  try {
    let accumulatedHtml = "";
    let conversationContents = [{ role: "user", parts: [{ text: prompt }] }];
    const MAX_PARTS = 5;

    for (let part = 1; part <= MAX_PARTS; part++) {
      if (part > 1) {
        updateProgressUi(
          `EXPANDING VAST CHEAT SHEET (PART ${part})...`,
          `Generated ${Math.round(accumulatedHtml.length / 1024)} KB so far for "${topic}" — continuing until 100% complete...`
        );
      }

      const payload = {
        model: "gemini-2.5-flash",
        contents: conversationContents,
        generationConfig: {
          maxOutputTokens: 16384,
          temperature: 0.1,
          thinkingConfig: { thinkingBudget: 0 }
        }
      };

      let chunkText = "";
      let finishReason = "STOP";

      try {
        const response = await fetch("/api/gemini", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        let data;
        try {
          data = await response.json();
        } catch (e) {
          data = null;
        }

        const candidateParts = data?.candidates?.[0]?.content?.parts || [];
        chunkText = candidateParts.filter(p => !p.thought).map(p => p.text || "").join("") || data?.text || "";
        finishReason = data?.candidates?.[0]?.finishReason || "STOP";

        const isErrorFallbackText = chunkText.includes("AI Quota Exhausted") || chunkText.includes("_AI uplink failed");

        if (!response.ok || isErrorFallbackText) {
          if (accumulatedHtml.length > 500) {
            console.warn(`Cheat sheet continuation part ${part} returned error/quota warning; preserving ${accumulatedHtml.length} chars already generated.`);
            break;
          }
          throw new Error(isErrorFallbackText
            ? "AI Quota Exhausted across providers. Please try again in a moment."
            : `API Error: ${response.status}`);
        }
      } catch (partErr) {
        if (accumulatedHtml.length > 500) {
          console.warn(`Cheat sheet continuation part ${part} failed; preserving ${accumulatedHtml.length} chars already generated:`, partErr);
          break;
        }
        throw partErr;
      }

      if (!chunkText.trim()) break;

      accumulatedHtml = stitchCheatSheetHtmlChunks(accumulatedHtml, chunkText);

      if (isCheatSheetOutputComplete(accumulatedHtml, finishReason)) {
        break;
      }

      // Prepare continuation turn for the remaining content
      const tailSnippet = accumulatedHtml.slice(-600);
      const continuationInstruction = `Your previous HTML output for the cheat sheet on "${topic}" was cut off before completion.
Here are the exact last characters you output:
"""
${tailSnippet}
"""
CRITICAL CONTINUATION INSTRUCTIONS:
1. Continue outputting the EXACT raw HTML from the exact point where you stopped.
2. Do NOT repeat the <style> block, title banner, or any cards/HTML already generated.
3. Do NOT wrap your output in \`\`\`html markdown fences.
4. Complete the unfinished card/element first, and then generate ALL remaining items, commands, formations, and sections exhaustively without skipping or summarizing.
5. Close all open HTML tags properly and end with <!-- CHEAT_SHEET_COMPLETE -->.`;

      let modelTurnHtml = accumulatedHtml;
      if (accumulatedHtml.length > 12000) {
        const styleMatch = accumulatedHtml.match(/<style[\s\S]*?<\/style>/i);
        const styleBlock = styleMatch ? styleMatch[0] : "";
        modelTurnHtml = `${styleBlock}\n${accumulatedHtml.slice(0, 600)}\n<!-- ...middle sections omitted for context window... -->\n${accumulatedHtml.slice(-2500)}`;
      }

      conversationContents = [
        { role: "user", parts: [{ text: prompt }] },
        { role: "model", parts: [{ text: modelTurnHtml }] },
        { role: "user", parts: [{ text: continuationInstruction }] }
      ];
    }

    if (!accumulatedHtml || accumulatedHtml.trim().length < 50) {
      throw new Error("Failed to generate Graphic Cheat Sheet. Try again.");
    }

    renderCheatSheetResult(area, accumulatedHtml);

  } catch (err) {

    console.error("Cheat Sheet Error:", err);

    try {
      renderCheatSheetResult(area, buildFallbackGraphicCheatSheetHtml(topic));
    } catch (fallbackErr) {
      area.className = "ai-response-area fade-in";
      let msg = err.message || "Failed to generate Graphic Cheat Sheet. Try again.";
      area.innerHTML = `<p style="color: var(--danger);">${msg}</p>`;
    }

  }

}



window.downloadCheatSheetImage = async function() {

  const content = document.getElementById("cheat-sheet-content");

  if (!content) return;

  if (typeof html2canvas === "undefined") {

    alert("Image generator library is loading, please wait a second and try again.");

    return;

  }

  const saveBtn = document.getElementById("save-cheatsheet-img-btn");
  const originalBtnHtml = saveBtn ? saveBtn.innerHTML : "";
  if (saveBtn) {
    saveBtn.disabled = true;
    saveBtn.innerHTML = "Rendering HD PNG...";
  }

  try {
    // Ensure all dynamic styles/containers are unclipped before measuring
    unclipRenderedCheatSheetDom(content);

    if (window.MathJax && typeof window.MathJax.typesetPromise === "function") {
      try { await window.MathJax.typesetPromise([content]); } catch (e) {}
    }
    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch (e) {}
    }

    const liveWidth = Math.max(Math.ceil(content.scrollWidth), Math.ceil(content.offsetWidth), 320);
    const liveHeight = Math.max(Math.ceil(content.scrollHeight), Math.ceil(content.offsetHeight), 200);

    // Accurate per-platform detection (avoid penalizing narrow desktop windows with iOS mobile canvas caps)
    const ua = navigator.userAgent || "";
    const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);
    const isMobileDevice = isIOS || isAndroid || /webOS|BlackBerry|IEMobile|Opera Mini/i.test(ua);

    // Use a generous, crisp poster width so cards breathe horizontally, text is large & crisp,
    // and ultra-tall skinny strips become shorter, higher-DPI exports.
    const targetWidth = isMobileDevice
      ? Math.max(liveWidth, 1200)
      : Math.min(Math.max(liveWidth, 1440), 1600);

    // Measure exact reflowed height at targetWidth so scaling & tiling math is pixel-exact
    let exactHeight = liveHeight;
    if (targetWidth !== liveWidth) {
      const measureHost = document.createElement("div");
      measureHost.style.cssText = `position:fixed;left:-99999px;top:0;width:${targetWidth}px;min-width:${targetWidth}px;max-width:${targetWidth}px;height:auto;visibility:hidden;pointer-events:none;z-index:-1;box-sizing:border-box;`;
      const measureClone = content.cloneNode(true);
      measureClone.removeAttribute("id");
      measureClone.style.setProperty("width", `${targetWidth}px`, "important");
      measureClone.style.setProperty("max-width", `${targetWidth}px`, "important");
      measureClone.style.setProperty("height", "auto", "important");
      measureClone.style.setProperty("max-height", "none", "important");
      measureClone.style.setProperty("overflow", "visible", "important");
      measureClone.style.setProperty("box-sizing", "border-box", "important");
      measureHost.appendChild(measureClone);
      document.body.appendChild(measureHost);
      try {
        unclipRenderedCheatSheetDom(measureClone);
        prepareAndFitMathJaxEquations(measureClone, true);
        const h = Math.ceil(Math.max(measureClone.scrollHeight, measureClone.getBoundingClientRect().height));
        if (h > 100) exactHeight = h;
      } catch (_) {
        exactHeight = Math.max(400, Math.ceil(liveHeight * (liveWidth / targetWidth) * 1.1));
      } finally {
        measureHost.remove();
      }
    }

    // Platform-accurate GPU canvas limits (avoids unnecessary downscaling on Desktop & Android)
    const MAX_CANVAS_DIM = isIOS ? 8192 : (isAndroid ? 14000 : 16000);
    const MAX_CANVAS_AREA = isIOS ? 16000000 : (isAndroid ? 36000000 : 64000000);
    const MAX_PREFERRED_SCALE = isMobileDevice ? 3 : 4;
    const MIN_ULTRA_HD_SCALE = isIOS ? 2 : 3;

    const maxSafeScaleByDim = Math.min(MAX_CANVAS_DIM / targetWidth, MAX_CANVAS_DIM / exactHeight);
    const maxSafeScaleByArea = Math.sqrt(MAX_CANVAS_AREA / (targetWidth * exactHeight));
    const maxSafeSingleScale = Math.min(MAX_PREFERRED_SCALE, maxSafeScaleByDim, maxSafeScaleByArea);

    // Prefer clean INTEGER scales (4x, 3x, 2x) to eliminate sub-pixel font blurring & pixel tearing on zoom
    const integerScales = [4, 3, 2].filter(s => s <= maxSafeSingleScale + 0.01);
    const fallbackScales = [2.5, 2, 1.5, 1]
      .filter(s => s <= Math.max(maxSafeSingleScale, 1) + 0.01);
    const scaleCandidates = Array.from(new Set([...integerScales, ...fallbackScales]))
      .filter(s => s >= 1)
      .sort((a, b) => b - a);
    if (scaleCandidates.length === 0) scaleCandidates.push(1);

    // Pure-JS lossless PNG stitcher for ultra-tall cheat sheets so we NEVER have to downscale below 3x (or 2x on iOS)
    const encodeStripsToLosslessPngBlob = async (stripCanvases) => {
      if (!stripCanvases.length || typeof CompressionStream === "undefined") return null;
      const totalW = stripCanvases[0].width;
      const totalH = stripCanvases.reduce((acc, c) => acc + c.height, 0);
      if (totalW < 2 || totalH < 2) return null;

      const crcTable = new Uint32Array(256);
      for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
        crcTable[n] = c >>> 0;
      }
      const crc32 = (bytes) => {
        let c = 0xffffffff;
        for (let i = 0; i < bytes.length; i++) c = crcTable[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
        return (c ^ 0xffffffff) >>> 0;
      };
      const makeChunk = (type, data) => {
        const out = new Uint8Array(12 + data.length);
        const dv = new DataView(out.buffer);
        dv.setUint32(0, data.length, false);
        for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
        out.set(data, 8);
        dv.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)), false);
        return out;
      };

      const cs = new CompressionStream("deflate");
      const writer = cs.writable.getWriter();
      const reader = cs.readable.getReader();
      const compressedChunks = [];
      const readAllPromise = (async () => {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          compressedChunks.push(value);
        }
      })();

      const rowStride = 1 + totalW * 3;
      for (let sIdx = 0; sIdx < stripCanvases.length; sIdx++) {
        const sc = stripCanvases[sIdx];
        const ctx = sc.getContext("2d", { willReadFrequently: true });
        const imgData = ctx.getImageData(0, 0, totalW, sc.height).data;
        const sh = sc.height;
        const raw = new Uint8Array(sh * rowStride);
        for (let y = 0; y < sh; y++) {
          const dstRow = y * rowStride;
          const srcRow = y * totalW * 4;
          raw[dstRow] = 0; // PNG filter type: None
          let dst = dstRow + 1;
          let src = srcRow;
          for (let x = 0; x < totalW; x++) {
            raw[dst++] = imgData[src++];
            raw[dst++] = imgData[src++];
            raw[dst++] = imgData[src++];
            src++; // skip alpha (opaque dark canvas)
          }
        }
        await writer.write(raw);
        // Free GPU backing store immediately after consuming each strip
        sc.width = 0;
        sc.height = 0;
      }
      await writer.close();
      await readAllPromise;

      const totalCompLen = compressedChunks.reduce((sum, u) => sum + u.length, 0);
      const idatPayload = new Uint8Array(totalCompLen);
      let offset = 0;
      for (const u of compressedChunks) {
        idatPayload.set(u, offset);
        offset += u.length;
      }

      const sig = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
      const ihdr = new Uint8Array(13);
      const ihdrView = new DataView(ihdr.buffer);
      ihdrView.setUint32(0, totalW, false);
      ihdrView.setUint32(4, totalH, false);
      ihdr[8] = 8; // 8-bit depth
      ihdr[9] = 2; // Truecolor RGB (lossless)
      ihdr[10] = 0;
      ihdr[11] = 0;
      ihdr[12] = 0;

      return new Blob(
        [sig, makeChunk("IHDR", ihdr), makeChunk("IDAT", idatPayload), makeChunk("IEND", new Uint8Array(0))],
        { type: "image/png" }
      );
    };

    // Snapshot live visual properties using a transient data attribute so html2canvas's
    // pseudo-element cloning never shifts element indices.
    const liveSnapshots = new Map();
    const taggedLiveEls = [];
    let snapCounter = 0;
    content.querySelectorAll("*").forEach(el => {
      const tag = el.tagName ? el.tagName.toLowerCase() : "";
      if (tag === "style" || tag === "script") return;
      const cs = window.getComputedStyle(el);
      const opacity = cs ? parseFloat(cs.opacity) : 1;
      const isTextClip = !!(cs && (cs.backgroundClip === "text" || cs.webkitBackgroundClip === "text"));
      const hasAnimation = !!(cs && cs.animationName && cs.animationName !== "none");
      let svgW = 0, svgH = 0;
      if (tag === "svg") {
        const r = el.getBoundingClientRect();
        svgW = Math.round(r.width);
        svgH = Math.round(r.height);
      }
      if (hasAnimation || isTextClip || (svgW > 0 && svgH > 0) || (opacity > 0 && opacity < 1)) {
        const id = String(++snapCounter);
        el.setAttribute("data-cs-snap", id);
        taggedLiveEls.push(el);
        liveSnapshots.set(id, { opacity, isTextClip, hasAnimation, svgW, svgH });
      }
    });

    const cleanupLiveTags = () => {
      taggedLiveEls.forEach(el => {
        try { el.removeAttribute("data-cs-snap"); } catch (_) {}
      });
    };

    let actualClonedHeight = exactHeight;
    let actualClonedWidth = targetWidth;

    const captureCanvasAtScale = (scale, cropOpts = null) => html2canvas(content, {
      backgroundColor: "#0b1120",
      scale,
      useCORS: true,
      allowTaint: false,
      logging: false,
      scrollX: 0,
      scrollY: 0,
      windowWidth: targetWidth,
      windowHeight: Math.max(actualClonedHeight + 600, 1400),
      ...(cropOpts ? { x: 0, y: cropOpts.y, width: cropOpts.width || actualClonedWidth, height: cropOpts.height } : {}),
      onclone: (clonedDoc, clonedElement) => {
        const clonedContent = clonedElement || clonedDoc.getElementById("cheat-sheet-content");
        if (!clonedContent) return;

        // Isolate clonedContent directly at (0, 0) inside clonedDoc.body so fixed banners,
        // sidebar flex layouts, .main-content scroll offsets, and mobile media queries never clip or blank it.
        const bodyStyles = Array.from(clonedDoc.body.children).filter(
          child => child !== clonedContent && child.tagName && child.tagName.toLowerCase() === "style"
        );
        clonedDoc.body.innerHTML = "";
        bodyStyles.forEach(st => clonedDoc.body.appendChild(st));
        clonedDoc.body.appendChild(clonedContent);

        [clonedDoc.documentElement, clonedDoc.body].forEach(rootEl => {
          if (!rootEl || !rootEl.style) return;
          rootEl.style.setProperty("margin", "0", "important");
          rootEl.style.setProperty("padding", "0", "important");
          rootEl.style.setProperty("width", `${targetWidth}px`, "important");
          rootEl.style.setProperty("min-width", `${targetWidth}px`, "important");
          rootEl.style.setProperty("max-width", "none", "important");
          rootEl.style.setProperty("height", "auto", "important");
          rootEl.style.setProperty("min-height", "0", "important");
          rootEl.style.setProperty("max-height", "none", "important");
          rootEl.style.setProperty("overflow", "visible", "important");
          rootEl.style.setProperty("overflow-x", "visible", "important");
          rootEl.style.setProperty("overflow-y", "visible", "important");
          rootEl.style.setProperty("display", "block", "important");
          rootEl.style.setProperty("position", "static", "important");
          rootEl.style.setProperty("background", "#0b1120", "important");
          rootEl.style.setProperty("transform", "none", "important");
          rootEl.style.setProperty("opacity", "1", "important");
        });

        clonedContent.style.setProperty("position", "static", "important");
        clonedContent.style.setProperty("margin", "0", "important");
        clonedContent.style.setProperty("width", `${targetWidth}px`, "important");
        clonedContent.style.setProperty("max-width", `${targetWidth}px`, "important");
        clonedContent.style.setProperty("height", "auto", "important");
        clonedContent.style.setProperty("min-height", "0", "important");
        clonedContent.style.setProperty("max-height", "none", "important");
        clonedContent.style.setProperty("overflow", "visible", "important");
        clonedContent.style.setProperty("box-sizing", "border-box", "important");
        clonedContent.style.setProperty("box-shadow", "none", "important");
        clonedContent.style.setProperty("border-radius", "0", "important");
        clonedContent.style.setProperty("opacity", "1", "important");
        clonedContent.style.setProperty("visibility", "visible", "important");
        clonedContent.style.setProperty("transform", "none", "important");
        clonedContent.style.setProperty("animation", "none", "important");
        clonedContent.style.setProperty("transition", "none", "important");
        clonedContent.style.setProperty("-webkit-font-smoothing", "antialiased", "important");
        clonedContent.style.setProperty("-moz-osx-font-smoothing", "grayscale", "important");
        clonedContent.style.setProperty("text-rendering", "geometricPrecision", "important");
        clonedContent.scrollTop = 0;
        clonedContent.scrollLeft = 0;

        // Sanitize CSS color functions unsupported by html2canvas 1.4.1 (oklch, oklab, color-mix, etc.)
        clonedDoc.querySelectorAll("style").forEach(st => {
          if (st.textContent && /(?:color-mix|oklch|oklab|lch|lab|color)\s*\(/i.test(st.textContent)) {
            st.textContent = stripUnsupportedHtml2CanvasColors(st.textContent);
          }
        });

        clonedContent.querySelectorAll("*").forEach(el => {
          const snapId = el.getAttribute("data-cs-snap");
          const snap = snapId ? liveSnapshots.get(snapId) : null;
          if (el.style) {
            const rawInlineStyle = el.getAttribute("style");
            if (rawInlineStyle && /(?:color-mix|oklch|oklab|lch|lab|color)\s*\(/i.test(rawInlineStyle)) {
              el.setAttribute("style", stripUnsupportedHtml2CanvasColors(rawInlineStyle));
            }
            el.style.setProperty("backdrop-filter", "none", "important");
            el.style.setProperty("-webkit-backdrop-filter", "none", "important");
            el.style.setProperty("animation", "none", "important");
            el.style.setProperty("transition", "none", "important");
            if (snap && !Number.isNaN(snap.opacity) && snap.opacity > 0) {
              el.style.setProperty("opacity", String(snap.opacity), "important");
            }
            if (snap && snap.isTextClip) {
              el.style.setProperty("background-image", "none", "important");
              el.style.setProperty("background-clip", "border-box", "important");
              el.style.setProperty("-webkit-background-clip", "border-box", "important");
              el.style.setProperty("-webkit-text-fill-color", "#38bdf8", "important");
              el.style.setProperty("color", "#38bdf8", "important");
            }
          }
          if (snap && snap.svgW > 0 && snap.svgH > 0) {
            if (!el.getAttribute("width") || !el.getAttribute("height")) {
              el.setAttribute("width", String(snap.svgW));
              el.setAttribute("height", String(snap.svgH));
            }
            if (!el.getAttribute("xmlns")) {
              el.setAttribute("xmlns", "http://www.w3.org/2000/svg");
            }
          }
          if (snapId) el.removeAttribute("data-cs-snap");
        });

        unclipRenderedCheatSheetDom(clonedContent);
        prepareAndFitMathJaxEquations(clonedContent, true);

        // Record true post-unclip layout dimensions inside html2canvas's own clone so zero bottom pixels are ever clipped
        try {
          const measuredH = Math.ceil(Math.max(clonedContent.scrollHeight, clonedContent.offsetHeight, clonedContent.getBoundingClientRect().height));
          const measuredW = Math.ceil(Math.max(clonedContent.scrollWidth, clonedContent.offsetWidth, targetWidth));
          if (measuredH > 100) actualClonedHeight = measuredH;
          if (measuredW > 0) actualClonedWidth = measuredW;
        } catch (_) {}
      }
    });

    const baseName = getCheatSheetExportBasename();
    const isCapacitorNative = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
    const deliverPngBlob = async (pngBlob) => {
      if (!pngBlob || pngBlob.size <= 0) return false;
      if (isCapacitorNative) {
        const dataUrl = await new Promise(res => {
          const fr = new FileReader();
          fr.onloadend = () => res(fr.result);
          fr.onerror = () => res(null);
          fr.readAsDataURL(pngBlob);
        });
        if (dataUrl) triggerDownloadUrl(dataUrl, `${baseName}.png`);
        else triggerDownloadUrl(URL.createObjectURL(pngBlob), `${baseName}.png`);
      } else {
        triggerDownloadUrl(URL.createObjectURL(pngBlob), `${baseName}.png`);
      }
      return true;
    };

    let exported = false;

    const runTiledUltraHdExport = async (tiledScale) => {
      if (typeof CompressionStream === "undefined") return false;
      const maxStripCssH = Math.max(
        800,
        Math.min(1400, Math.floor(MAX_CANVAS_AREA / (targetWidth * tiledScale * tiledScale * 1.35)))
      );
      try {
        const stripCanvases = [];
        let stripOk = true;
        let stripY = 0;
        let stripIndex = 0;
        const MAX_STRIPS = 32; // Covers up to ~44,000 CSS px tall without ever dropping a single card or footer!

        while (stripY < actualClonedHeight && stripIndex < MAX_STRIPS) {
          const estTotal = Math.max(1, Math.ceil(actualClonedHeight / maxStripCssH));
          if (saveBtn) saveBtn.innerHTML = `Rendering Ultra-HD (${stripIndex + 1}/${estTotal})...`;
          const remainingH = actualClonedHeight - stripY;
          const stripH = Math.min(maxStripCssH, remainingH);
          if (stripH <= 0) break;

          const sc = await captureCanvasAtScale(tiledScale, { y: stripY, width: targetWidth, height: stripH });
          if (!sc || sc.width < 2 || sc.height < 2) {
            stripOk = false;
            break;
          }
          if (stripCanvases.length > 0 && sc.width !== stripCanvases[0].width) {
            stripOk = false;
            sc.width = 0; sc.height = 0;
            break;
          }
          stripCanvases.push(sc);
          stripY += stripH;
          stripIndex++;
        }

        if (stripOk && stripCanvases.length > 0 && !isCanvasVisiblyBlank(stripCanvases[0])) {
          if (saveBtn) saveBtn.innerHTML = "Encoding Lossless 4K PNG...";
          const tiledBlob = await encodeStripsToLosslessPngBlob(stripCanvases);
          if (tiledBlob && await deliverPngBlob(tiledBlob)) {
            return true;
          }
        } else {
          stripCanvases.forEach(c => { c.width = 0; c.height = 0; });
        }
      } catch (tileErr) {
        console.warn("[CheatSheet Export] Tiled Ultra-HD capture failed; falling back to single-pass:", tileErr);
      }
      return false;
    };

    try {
      // If cheat sheet is very tall so a single canvas can't reach Ultra-HD integer scale (3x desktop/Android, 2x iOS),
      // capture crisp lossless horizontal tiles from top to very bottom and stitch into ONE full-resolution PNG!
      if (maxSafeSingleScale < MIN_ULTRA_HD_SCALE && typeof CompressionStream !== "undefined") {
        exported = await runTiledUltraHdExport(MIN_ULTRA_HD_SCALE);
      }

      // Standard single-pass integer Ultra-HD capture (4x / 3x / 2x lossless PNG)
      for (let i = 0; !exported && i < scaleCandidates.length; i++) {
        const candidateScale = scaleCandidates[i];
        const hasLowerFallback = i < scaleCandidates.length - 1;
        if (saveBtn) saveBtn.innerHTML = `Rendering ${candidateScale}x Ultra-HD PNG...`;
        let canvas;
        try {
          canvas = await captureCanvasAtScale(candidateScale);
        } catch (scaleErr) {
          console.warn(`[CheatSheet Export] Capture failed at scale ${candidateScale}x:`, scaleErr);
          continue;
        }

        if (!canvas || canvas.width < 2 || canvas.height < 2) {
          console.warn(`[CheatSheet Export] Empty canvas dimensions at scale ${candidateScale}x.`);
          continue;
        }

        // Completeness guard: if actual cloned height grew larger than single-canvas limit or got truncated, switch to lossless tiled export!
        const expectedMinPxH = Math.floor(actualClonedHeight * candidateScale * 0.94);
        if (canvas.height < expectedMinPxH && typeof CompressionStream !== "undefined") {
          console.warn(`[CheatSheet Export] Single-pass canvas truncated (${canvas.height}px < expected ${expectedMinPxH}px); switching to lossless tiled Ultra-HD capture.`);
          canvas.width = 0;
          canvas.height = 0;
          exported = await runTiledUltraHdExport(MIN_ULTRA_HD_SCALE);
          if (exported) break;
          continue;
        }

        // If reflow produced a canvas exceeding safe browser/GPU limits, prefer lossless tiled Ultra-HD before stepping down
        if (canvas.width > MAX_CANVAS_DIM * 1.05 || canvas.height > MAX_CANVAS_DIM * 1.05 || (canvas.width * canvas.height) > MAX_CANVAS_AREA * 1.1) {
          console.warn(`[CheatSheet Export] Canvas ${canvas.width}x${canvas.height} at ${candidateScale}x exceeds safe limit.`);
          canvas.width = 0;
          canvas.height = 0;
          if (typeof CompressionStream !== "undefined") {
            exported = await runTiledUltraHdExport(MIN_ULTRA_HD_SCALE);
            if (exported) break;
          }
          if (hasLowerFallback) continue;
        }

        // Verify the rendered canvas actually contains visible non-blank pixels before downloading
        if (isCanvasVisiblyBlank(canvas)) {
          console.warn(`[CheatSheet Export] Blank canvas detected at scale ${candidateScale}x (${canvas.width}x${canvas.height}); retrying lower scale.`);
          canvas.width = 0;
          canvas.height = 0;
          continue;
        }

        const pngBlob = await canvasToBlobWithType(canvas, "image/png");
        if (pngBlob && await deliverPngBlob(pngBlob)) {
          canvas.width = 0;
          canvas.height = 0;
          exported = true;
          break;
        }

        canvas.width = 0;
        canvas.height = 0;
      }
    } finally {
      cleanupLiveTags();
    }

    if (!exported) {
      alert("Could not generate a valid PNG image on this device due to image size limits. Please use 'Save Vector PDF' for an ultra-sharp, lossless copy.");
    }

  } catch (err) {

    console.error("Error generating image:", err);

    alert("Failed to save image. Please try again or use 'Save Vector PDF'.");

  } finally {
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.innerHTML = originalBtnHtml;
    }
  }

}



async function triggerAiVisualRecon() {

  const fileInput = document.getElementById("ai-doubt-image-input");

  const hasImage = fileInput && fileInput.files && fileInput.files[0];

  

  if (!hasImage) {

    alert("Cadet, you must attach an image for Visual Reconnaissance.");

    return;

  }

  

  const area = document.getElementById("ai-result-area");

  area.style.display = "block";

  area.className = "ai-response-area loading";

  area.innerHTML = `

    <div style="text-align: center; margin-top: 20px;">

      <div class="cbt-spinner" style="border-color: var(--accent); border-top-color: transparent; width: 40px; height: 40px; border-width: 4px; margin: 0 auto 16px;"></div>

      <p style="color: var(--accent); font-family: var(--font-logo); font-weight: 600;">INITIATING VISUAL RECONNAISSANCE...</p>

      <p style="color: var(--text-muted); font-size: 0.9rem;">Dronacharya AI is analyzing the asset...</p>

    </div>

  `;



  // Read the image

  const file = fileInput.files[0];

  let imagePart = null;

  const reader = new FileReader();

  const fileData = await new Promise((resolve) => {

    reader.onload = (e) => resolve(e.target.result);

    reader.readAsDataURL(file);

  });

  const base64Data = fileData.split(',')[1];

  imagePart = { inlineData: { data: base64Data, mimeType: file.type } };



  const prompt = `You are Dronacharya AI, a strict Military Guru for Defence Aspirants.

The cadet has uploaded an image of a military asset, map, or strategic location.

Analyze the image. Then, generate a short, high-yield, exam-oriented quiz question about what is in the image.

Do NOT just tell them what the image is immediately. Give them a multiple-choice question testing their knowledge about it (e.g. its manufacturer, its range, its strategic location, or the war it was used in).

Provide the question, 4 options, and then a hidden section (using HTML <details> and <summary> tags) containing the correct answer and a highly detailed briefing about the asset.

Format entirely in clean HTML.`;



  try {

    const payload = {

      model: 'gemini-2.5-flash',

      contents: [{

        parts: [

          { text: prompt },

          imagePart

        ]

      }]

    };

    

    const response = await fetch('/api/gemini', {

      method: 'POST',

      headers: { 'Content-Type': 'application/json' },

      body: JSON.stringify(payload)

    });



    if (!response.ok) throw new Error("API Error");

    const data = await response.json();

    let reportHtml = (data.candidates?.[0]?.content?.parts?.[0]?.text || data.text || "").replace(/\`\`\`html/g, "").replace(/\`\`\`/g, "").trim();



    area.className = "ai-response-area fade-in";

    area.innerHTML = `

      <div style="padding: 20px;">

        <h3 style="color: var(--accent); margin-bottom: 20px; display:flex; align-items:center; gap:8px;">

          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">

            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />

            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />

          </svg>

          VISUAL RECONNAISSANCE QUIZ

        </h3>

        <div style="line-height: 1.8; font-size: 1rem; color: var(--text-primary);">

          ${reportHtml}

        </div>

      </div>

    `;



  } catch (err) {

    console.error("Recon Error:", err);

    area.className = "ai-response-area fade-in";

    area.innerHTML = `<p style="color: var(--danger);">Failed to retrieve recon data. Try uploading a different image or check network connection.</p>`;

  }

}



async function triggerAiQuestionGeneration(templateKey, customQueryText = "") {

  const area = document.getElementById("ai-result-area");

  area.style.display = "block";

  area.className = "ai-response-area loading";

  

  const topicName = customQueryText || (templateKey && AI_TOPIC_TEMPLATES[templateKey] ? AI_TOPIC_TEMPLATES[templateKey].topic : "Tactical Topic");

  

  let syllabusContext = "";

  if (templateKey && window.OFFICIAL_SYLLABUS_DATA && window.OFFICIAL_SYLLABUS_DATA[templateKey]) {

    syllabusContext = `\n\nOfficial syllabus context: ${window.OFFICIAL_SYLLABUS_DATA[templateKey]}`;

  }

  

  let pyqContext = "";

  if (templateKey && window.PYQ_TRENDS_DATA && window.PYQ_TRENDS_DATA[templateKey]) {

    pyqContext = `\n\nActual Questions, numerical patterns, and conceptual trends from the last 7 years (2020-2026) of UPSC/AFCAT exams on this topic: ${window.PYQ_TRENDS_DATA[templateKey]}`;

  }



  const promptText = `You are an expert examiner for Indian Defence Examinations (NDA, CDS, AFCAT).

Generate exactly 10 high-yield, exam-standard multiple-choice questions for the topic "${topicName}" to teach the topic comprehensively and prepare the user to clear the exam.

Twist the questions in all possible ways they can be asked in the actual exam. Specifically include:

- At least 2 numerical or calculation-based questions (if applicable to the subject).

- At least 2 statement-based questions (e.g., "Which of the following statements is/are correct?").

- At least 2 assertion-reasoning or exception-based questions.

- Match the following or chronological sequence questions (where appropriate).

- Twisted conceptual questions designed to expose common exam traps and misconceptions.

${syllabusContext}${pyqContext}



For each of the 10 questions, provide:

1. The question text.

2. 4 distinct options (a, b, c, d).

3. The index of the correct option (0 for A, 1 for B, 2 for C, 3 for D).

4. A highly detailed, step-by-step educational explanation that teaches the concept clearly and resolves why other options are incorrect.



Your response must be a single JSON object in the following format:

{

  "topic": "${topicName}",

  "questions": [

    {

      "question": "question text",

      "options": ["Option A", "Option B", "Option C", "Option D"],

      "correct": 0,

      "explanation": "detailed step-by-step explanation"

    },

    ... (exactly 10 questions)

  ]

}

Do not output any surrounding markdown formatting (no \`\`\`json, no \`\`\`), do not output any other text. Output only the raw JSON. Do NOT use any emojis, icons, or pictorial characters anywhere in the questions, options, or explanations. Keep the content completely emoji-free.`;



  const modelsToTry = ["gemini-1.5-flash", "gemini-2.5-flash", "gemini-3.1-flash-lite", "gemini-2.0-flash", "gemini-1.5-flash", "gemini-1.5-pro"];

  let success = false;

  let generatedData = null;



  for (const model of modelsToTry) {

    try {

      const response = await fetch('/api/gemini', {

        method: "POST",

        headers: { "Content-Type": "application/json" },

        body: JSON.stringify({

          model: model,

          contents: [{ parts: [{ text: promptText }] }],

          generationConfig: {

            temperature: 0.2,

            response_mime_type: 'application/json'

          }

        })

      });



      if (response.ok) {

        const resData = await response.json();

        if (resData.candidates && resData.candidates[0] && resData.candidates[0].content && resData.candidates[0].content.parts[0]) {

          let text = resData.candidates[0].content.parts[0].text.trim();

          if (text.startsWith('```json')) text = text.substring(7);

          if (text.startsWith('```')) text = text.substring(3);

          if (text.endsWith('```')) text = text.substring(0, text.length - 3);

          

          generatedData = JSON.parse(text.trim());

          success = true;

          break;

        }

      }

    } catch (err) {

      console.error(`Failed to generate questions using model ${model}:`, err);

    }

  }



  area.className = "ai-response-area";

  

  if (!success || !generatedData || !generatedData.questions || generatedData.questions.length < 10) {

    console.warn("API question generation failed or incomplete, using fallback...");

    if (templateKey && AI_TOPIC_TEMPLATES[templateKey]) {

      generatedData = AI_TOPIC_TEMPLATES[templateKey];

    } else {

      generatedData = {

        topic: topicName,

        questions: [

          {

            question: `[FALLBACK] In reference to "${topicName}", which of the following statements represents the core concept tested under National Defence service guidelines?`,

            options: [

              `Hypothesis showing standard operational and mathematical behavior of ${topicName}.`,

              `Tactical deployment parameters corresponding strictly to ${topicName} values.`,

              "Both A and B are correct depending on parameters specified in the exam syllabus.",

              "None of the above statements represent the core concept accurately."

            ],

            correct: 2,

            explanation: `Let's break down the subject matter of ${topicName}. In typical Defence Entrance exams, ${topicName} is studied to check logical application and standard definitions.`

          }

        ]

      };

    }

  }



  let html = `

    <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border); padding-bottom:12px; margin-bottom:20px;">

      <h3 style="font-family:var(--font-logo); color: var(--accent);"> AI-GENERATED WORKSPACE: ${generatedData.topic.toUpperCase()}</h3>

      <span style="font-size:0.75rem; color:var(--text-muted); font-family:var(--font-mono)">QUESTIONS: ${generatedData.questions.length} | DEPTH: HIGH</span>

    </div>

    <p style="font-size:0.9rem; color:var(--text-secondary); margin-bottom:24px;">

      Generated <strong>${generatedData.questions.length} twisted revision questions</strong> with detailed step-by-step solutions below.

    </p>

  `;

  

  generatedData.questions.forEach((q, qIdx) => {

    html += `

      <div class="panel" style="margin-bottom:20px; background-color:rgba(0,0,0,0.15);" id="ai-q-${qIdx}">

        <div style="font-size:0.8rem; font-family:var(--font-mono); color:var(--text-muted); margin-bottom:8px;">Generated Question ${qIdx+1}</div>

        <p style="font-weight:600; margin-bottom:16px; font-size:0.95rem;">${q.question}</p>

        <div style="display:flex; flex-direction:column; gap:8px;">

    `;

    

    q.options.forEach((opt, optIdx) => {

      html += `

        <button class="action-btn" onclick="checkAiConsoleQuestion(${qIdx}, ${optIdx}, ${q.correct}, this)" style="text-align:left; width:100%; justify-content:flex-start;">

          ${String.fromCharCode(65 + optIdx)}. ${opt}

        </button>

      `;

    });

    

    html += `

        </div>

        <div class="solution-explanation" id="ai-explain-${qIdx}" style="display:none; margin-top:14px;">

          <strong>Solution explanation:</strong><br>

          ${q.explanation}

        </div>

      </div>

    `;

  });

  

  area.innerHTML = html;

}



async function triggerAiSolveDoubt(templateKey, customQueryText = "", contextText = "") {

  const area = document.getElementById("ai-result-area");

  area.style.display = "block";

  area.className = "ai-response-area loading";



  let topicName = "";

  if (templateKey && AI_TOPIC_TEMPLATES[templateKey]) {

    topicName = AI_TOPIC_TEMPLATES[templateKey].topic;

  } else {

    topicName = customQueryText || "Your topic";

  }



  area.innerHTML = `

    <div class="panel" style="margin-bottom:20px;">

      <h3 style="font-family:var(--font-logo); color: var(--accent);"> Explanation: ${topicName}</h3>

      <p style="font-size:0.9rem; color:var(--text-muted); margin-top:12px;"> AI is generating explanation...</p>

    </div>

  `;

   let imagePart = null;

  const fileInput = document.getElementById("ai-doubt-image-input");

  if (fileInput && fileInput.files && fileInput.files[0]) {

    const file = fileInput.files[0];

    try {

      const base64Data = await new Promise((resolve, reject) => {

        const reader = new FileReader();

        reader.onload = () => {

          const result = reader.result;

          const base64 = result.substring(result.indexOf(",") + 1);

          resolve(base64);

        };

        reader.onerror = reject;

        reader.readAsDataURL(file);

      });

      imagePart = {

        inlineData: {

          mimeType: file.type,

          data: base64Data

        }

      };

      console.log("[DRONACHARYA-DOUBT] Successfully parsed attached image:", file.name);

    } catch (err) {

      console.error("[DRONACHARYA-DOUBT] Error reading image file:", err);

    }

  }



  let syllabusText = "";

  if (templateKey && window.OFFICIAL_SYLLABUS_DATA && window.OFFICIAL_SYLLABUS_DATA[templateKey]) {

    syllabusText = `\n\nEnsure you cover the official UPSC/AFCAT syllabus requirements: ${window.OFFICIAL_SYLLABUS_DATA[templateKey]}`;

  }

  

  let pyqText = "";

  if (templateKey && window.PYQ_TRENDS_DATA && window.PYQ_TRENDS_DATA[templateKey]) {

    pyqText = `\n\nTake note of the following actual questions and trends from the last 7 years (2020-2026) of UPSC/AFCAT exams on this topic, and ensure they are addressed in the explanation: ${window.PYQ_TRENDS_DATA[templateKey]}`;

  }



  let contextPrompt = "";

  if (contextText) {

    contextPrompt = `\n\nCONTEXT OF THE QUERY: The student clicked this term while studying/viewing: "${contextText}". You MUST use this context to resolve any ambiguity in the term.

Specifically, adapt the explanation dynamically to the context:

- For example, if the term is "NATO" and context is "History", explain its historical evolution (Cold War origin).

- If context is "Current Affairs", explain its modern geopolitical significance.

- If context is "Defence Studies", explain its military structure and doctrine.

- If context is "International Relations", explain its diplomatic relevance.

- Similarly, if they clicked "Cell" under a Biology topic, explain biological cells, whereas under a military/strategy topic, explain military planning cells. Make the entire explanation highly relevant to this specific context.`;

  }



  let prompt = `You are Guru Dronacharya, the legendary ancient tutor and guide, acting as the AI tutor for Indian Defence Examinations (NDA, CDS, AFCAT) and civil services exams. Speak with authority, deep wisdom, and encouraging pedagogical guidance.

Your goal is to teach the user the topic "${topicName}" so exceptionally well that they are fully equipped to clear the exam with excellent marks.

CRITICAL FACTUAL INTEGRITY: Rely strictly on verified primary facts and any verified ground-truth context provided. NEVER invent treaties, accords, summit outcomes, dates, or figures; if a detail is unverified, omit it and stay 100% within the requested topic scope.

Structure your notes as a comprehensive educational guide.${contextPrompt}`;



  if (imagePart) {

    prompt += `\n\nADDITIONAL INPUT: The student has attached an image containing a specific question or doubt related to "${topicName}". You must read and analyze the doubt from the attached image, solve it completely, and explain the solution with detailed step-by-step reasoning.`;

  }



  prompt += `\n\nIMPORTANT REQUIREMENT: Throughout your response, wrap any important terms, sub-topics, historical dates, organizations, treaties, laws, equations, or doctrines in double square brackets, e.g. [[Constituent Assembly]] or [[Article 19]], so that they act as recursive clickable knowledge graph nodes. Generate at least 15-20 such inline links.



Cover the following sections in your notes:

1. Level 1: Instant Definition:

   - A concise one-line explanation of "${topicName}".

2. Level 2: Detailed Concept Breakdown:

   - What it is, Why it exists, How it works, Historical background, Key components, Advantages, and Limitations.

3. Level 3: Exam-Oriented Notes:

   - Specific relevance to UPSC, CDS, AFCAT, NDA, SSC, and State PSC exams.

   - Frequently asked areas and common exam traps/misconceptions.

4. Level 4: Memory Techniques:

   - Mnemonics, short tricks, easy recall methods, and exam hacks. Wrap in <div class="mnemonic-box"><strong>Mnemonic:</strong> ...</div> or <div class="trap-box"><strong>Exam Trap:</strong> ...</div> or <div class="strategist-tip"><strong>Strategist Tip:</strong> ...</div>.

5. Level 5: Related Concepts:

   - Display 10-20 related terms as clickable AI knowledge links (e.g. [[Related Term 1]], [[Related Term 2]]).

6. Topic Dependency Tree:

   - Prerequisites (Foundational concepts to understand first, e.g. [[Prerequisite Concept]])

   - Advanced Concepts (What to study next, e.g. [[Advanced Concept]])

7. AI Follow-Up Learning:

   - Common Doubts Students Ask (Generate 5 questions starting with Why, How, When, Where, What if, e.g., "[[Why is this concept vital for national security?]]" - make sure they are fully wrapped in double square brackets so the user can click them to run a follow-up doubt resolution).

8. Visual Understanding:

   - Present comparative tables, step-by-step text flowcharts, chronological timelines, or cause-and-effect diagrams to map out the concept structurally.



Use bold headings, structured layout, and do NOT use any emojis, icons, or pictorial characters. Keep the content completely emoji-free and professional.${syllabusText}${pyqText}`;

  try {
    const ragRes = await fetch('/api/rag_search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: topicName + " " + (contextText || "") })
    });
    if (ragRes.ok) {
      const ragData = await ragRes.json();
      if (ragData.results && ragData.results.length > 0) {
        prompt += `\n\n=== RETRIEVED KNOWLEDGE BASE CONTEXT ===\n`;
        prompt += `CRITICAL INSTRUCTION: You MUST use ONLY the following retrieved context to answer the student's doubt. Do NOT hallucinate or use external knowledge. If the answer is not present in the context, explicitly state "I cannot find this specific detail in the syllabus notes, but here is what I know generally..."\n\n`;
        ragData.results.forEach((r, i) => {
          prompt += `--- Context Chunk ${i+1} (Source ID: ${r.id}, Similarity Score: ${r.similarity ? r.similarity.toFixed(2) : 'N/A'}) ---\n${r.document}\n\n`;
        });
        prompt += `=== END CONTEXT ===\n`;
        prompt += `Remember: Ground your entire explanation in the chunks provided above. Cite the Context Chunk numbers where relevant.\n`;
        
        // --- TELEMETRY / MEASURABILITY ---
        // Log to console so we can measure RAG performance
        console.log(`[RAG-ANALYTICS] Retrieved ${ragData.results.length} chunks for query: "${topicName}"`);
        ragData.results.forEach(r => console.log(`  -> Score: ${r.similarity} | ID: ${r.id}`));
      }
    }
  } catch (e) {
    console.error("RAG search failed, falling back to direct prompt:", e);
  }

  const modelsToTry = ["gemini-1.5-flash", "gemini-2.5-flash", "gemini-3.1-flash-lite", "gemini-2.0-flash", "gemini-1.5-flash", "gemini-1.5-pro"];

  let replyText = "";

  let success = false;



  for (const model of modelsToTry) {

    try {

      const parts = [{ text: prompt }];

      if (imagePart) {

        parts.push(imagePart);

      }

      const response = await fetch('/api/gemini', {

        method: "POST",

        headers: { "Content-Type": "application/json" },

        body: JSON.stringify({

          model: model,

          contents: [{ parts: parts }]

        })

      });

      if (response.ok) {

        const resData = await response.json();

        if (resData.candidates && resData.candidates[0] && resData.candidates[0].content && resData.candidates[0].content.parts[0]) {

          replyText = resData.candidates[0].content.parts[0].text;

          success = true;

          break;

        }

      }

    } catch (err) {

      console.error("Gemini API error:", err);

    }

  }



  if (success) {

    let formattedText = replyText

      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')

      .replace(/\*(.*?)\*/g, '<em>$1</em>')

      .replace(/`([^`\n]+)`/g, '<code style="background-color:rgba(255,255,255,0.05); padding:2px 4px; border-radius:4px;">$1</code>')

      .replace(/^#{1,3} (.+)$/gm, '<h4 style="color: var(--accent); margin:16px 0 8px;">$1</h4>')

      .replace(/\n/g, '<br/>');



    area.innerHTML = `

      <div class="panel" style="margin-bottom:20px;">

        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border); padding-bottom:12px; margin-bottom:20px;">

          <h3 style="font-family:var(--font-logo); color: var(--accent);"> AI Explanation: ${topicName}</h3>

          <span style="font-size:0.75rem; color:var(--text-muted); font-family:var(--font-mono)">POWERED BY GEMINI AI · FREE</span>

        </div>

        <div style="font-size:0.95rem; line-height:1.8; color:#f8fafc !important; font-weight: 400; letter-spacing: 0.3px; text-shadow: 0 0 1px rgba(255,255,255,0.1);">${parseWikiLinks(formattedText)}</div>

      </div>

    `;

    if (window.MathJax && typeof window.MathJax.typeset === 'function') {

      window.MathJax.typeset();

    }

  } else {

    area.innerHTML = `

      <div class="panel" style="margin-bottom:20px; border-color:var(--danger);">

        <h3 style="color:var(--danger);">AI Unavailable</h3>

        <p style="color:var(--text-secondary); margin-top:8px;">Could not reach the Gemini AI service. Please check your server connection and try again.</p>

      </div>

    `;

  }

}







function checkAiConsoleQuestion(qIdx, selectedIdx, correctIdx, btnElement) {

  const container = document.getElementById(`ai-q-${qIdx}`);

  const explanationDiv = document.getElementById(`ai-explain-${qIdx}`);

  

  container.querySelectorAll("button").forEach(btn => {

    btn.disabled = true;

    btn.style.opacity = "0.7";

  });

  

  if (selectedIdx === correctIdx) {

    btnElement.style.borderColor = "var(--accent)";

    btnElement.style.backgroundColor = "rgba(34, 197, 94, 0.1)";

    btnElement.style.color = "var(--accent)";

  } else {

    btnElement.style.borderColor = "var(--danger)";

    btnElement.style.backgroundColor = "rgba(239, 68, 68, 0.1)";

    btnElement.style.color = "var(--danger)";

    

    const correctBtn = container.querySelectorAll("button")[correctIdx];

    if (correctBtn) {

      correctBtn.style.borderColor = "var(--accent)";

      correctBtn.style.color = "var(--accent)";

    }

  }

  

  explanationDiv.style.display = "block";

}



// ==========================================

// 12. SYLLABUS TRACKER SCREEN MODULE

// ==========================================

function renderSyllabusTracker() {

  const list = document.getElementById("syllabus-tracker-list");

  list.innerHTML = "";

  

  SYLLABUS_DATABASE.forEach(group => {

    const groupDiv = document.createElement("div");

    groupDiv.className = "syllabus-group";

    

    const total = group.topics.length;

    let completed = 0;

    group.topics.forEach(t => {

      if (STATE.syllabusProgress[t.id] === 'completed') {

        completed++;

      }

    });

    

    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

    

    groupDiv.innerHTML = `

      <div class="syllabus-group-header">

        <div>

          <span class="syllabus-group-title">${group.exam} - ${group.subject}</span>

          <div style="font-size:0.75rem; color:var(--text-muted); margin-top:2px;">Tracked Core Topics</div>

        </div>

        <div style="text-align:right;">

          <span style="font-family:var(--font-mono); font-weight:bold; font-size:0.9rem;">${pct}% Complete</span>

          <div style="width: 120px;" class="progress-bar-container">

            <div class="progress-bar-fill" style="width: ${pct}%;"></div>

          </div>

        </div>

      </div>

      <div id="syllabus-topics-${group.exam}-${group.subject}"></div>

    `;

    

    list.appendChild(groupDiv);

    

    const topicsContainer = document.getElementById(`syllabus-topics-${group.exam}-${group.subject}`);

    

    group.topics.forEach(topic => {

      const row = document.createElement("div");

      row.className = "syllabus-row";

      

      const status = STATE.syllabusProgress[topic.id] || "not-started";

      let badgeClass = "not-started";

      let badgeText = "Not Started";

      

      if (status === "completed") {

        badgeClass = "completed";

        badgeText = "Revision Complete";

      } else if (status === "in-progress") {

        badgeClass = "in-progress";

        badgeText = "In Progress";

      }

      

      row.innerHTML = `

        <div class="syllabus-topic-name">${topic.name}</div>

        <div>

          <span class="status-badge ${badgeClass}">${badgeText}</span>

        </div>

        <div>

          <select class="status-selector" onchange="updateSyllabusTopicStatus('${topic.id}', this.value)">

            <option value="not-started" ${status === 'not-started' ? 'selected' : ''}>Not Started</option>

            <option value="in-progress" ${status === 'in-progress' ? 'selected' : ''}>In Progress</option>

            <option value="completed" ${status === 'completed' ? 'selected' : ''}>Completed</option>

          </select>

        </div>

      `;

      topicsContainer.appendChild(row);

    });

  });

}



function updateSyllabusTopicStatus(topicId, newStatus) {

  STATE.syllabusProgress[topicId] = newStatus;

  saveState();

  renderSyllabusTracker(); 

}



// ==========================================

// 12.5. AI PAPER SOLVER & CHATBOT MODULES

// ==========================================

// API calls are handled securely via the /api/gemini server proxy



function toggleDronaPanel() {

  const panel = document.getElementById("dronacharya-panel");

  if (panel) {

    panel.classList.toggle("active");

  }

}

// Alias for backward compatibility
window.toggleChatbot = toggleDronaPanel;
window.sendChatbotMessage = sendDronaQuery;



async function sendDronaQuery() {

  const inputEl = document.getElementById("drona-input");

  const container = document.getElementById("drona-chat-area");

  if (!inputEl || !container) return;

  

  const text = inputEl.value.trim();

  if (!text) return;

  if (typeof deductTokens === 'function') {

    if (!deductTokens(500)) return;

  }

  

  inputEl.value = "";

  

  const userMsgEl = document.createElement("div");

  userMsgEl.className = "drona-message user";

  userMsgEl.textContent = text;

  container.appendChild(userMsgEl);

  container.scrollTop = container.scrollHeight;

  

  const loadingEl = document.createElement("div");

  loadingEl.className = "drona-message ai";

  loadingEl.style.opacity = "0.7";

  loadingEl.textContent = "AI is thinking...";

  container.appendChild(loadingEl);

  container.scrollTop = container.scrollHeight;

  

  let contextText = "";

  if (typeof selectedTopicId !== 'undefined' && selectedTopicId) {

    const notesScreen = document.getElementById("screen-notes");

    if (notesScreen && notesScreen.classList.contains("active")) {

      const _chatExpandedNotes = lookupExpandedNotes(selectedTopicId);
      if (_chatExpandedNotes) {

        contextText = _chatExpandedNotes.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').substring(0, 3000);

      } else if (typeof NOTES_DATABASE !== 'undefined') {

        const subject = NOTES_DATABASE[selectedSubjectId];

        const chapter = subject?.chapters.find(c => c.id === selectedChapterId);

        const topic = chapter?.topics.find(t => t.id === selectedTopicId);

        if (topic && topic.notes) {

          contextText = topic.notes.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').substring(0, 3000);

        }

      }

    }

  }



  let promptText = `You are Dronacharya, the legendary ancient tutor and guide, acting as the AI tutor for cadets preparing for NDA, CDS, AFCAT, CAPF, SSC, and other competitive defence examinations. Speak with the authority, deep wisdom, and encouraging pedagogical guidance of Guru Dronacharya.

Your direct answer must be exactly one line, unless the user explicitly asks for an explanation. Do not give unnecessarily long answers.

- SPECIAL RULE FOR PREVIOUS YEAR QUESTIONS (PYQs): Analyze the user's doubt and cross-reference it with the provided context and your knowledge of previous year papers. If it matches a Previous Year Question (PYQ) from a defence exam, explicitly tell the user that it is a PYQ at the beginning of your response.

- SOURCE INTEGRITY & ZERO FABRICATION: Prioritize official, primary information (PIB, MEA, MoD, Supreme Court, Gazette of India, RBI, NITI Aayog, DRDO, ISRO, UN, etc.) and any verified ground-truth context provided. NEVER invent names of treaties, accords, declarations, meetings, dates, or equipment specifications. Stay strictly within the scope of the user's question and omit any unverified detail rather than guessing.

- IMAGE GENERATION: If the user explicitly asks for an image, diagram, or picture, you MUST generate it by including a markdown image tag using the Pollinations API. Format exactly like this: ![Image Description](https://image.pollinations.ai/prompt/{URL_ENCODED_IMAGE_PROMPT}?width=1024&height=1024&nologo=true). Ensure the {URL_ENCODED_IMAGE_PROMPT} is highly detailed, extremely descriptive, and 100% accurate to the user's request. Accuracy is 100% critical and cannot be compromised.

- EXHAUSTIVE LISTS: If the user explicitly asks for "all", "every", or an "exhaustive" list of items (e.g., "all aircraft", "all regiments"), you MUST NOT summarize or sample just a few. You must override brevity rules and list EVERY SINGLE item in that category comprehensively, without truncating.



Doubt to solve: ${text}`;

  if (contextText.length > 50) {

    promptText += `\n\nCONTEXT (The user is currently reading this material):\n${contextText}\n\nUse this context to inform your answer if relevant. Format math with $ or $$.`;

  }

  if (typeof selectedTopicId !== 'undefined' && selectedTopicId && window.PYQ_TRENDS_DATA && window.PYQ_TRENDS_DATA[selectedTopicId]) {
    promptText += `\n\nPREVIOUS YEAR PAPERS (PYQ) CONTEXT:\n${window.PYQ_TRENDS_DATA[selectedTopicId]}\nUse this to identify if the user's doubt is a PYQ.`;
  }

  

  try {

    const modelsToTry = ["gemini-3.1-flash-lite", "gemini-1.5-flash", "gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-pro"];

    let success = false;

    let replyText = "";

    let lastStatus = 0;

    

    for (const model of modelsToTry) {

      try {

        const response = await fetch('/api/gemini', {

          method: "POST",

          headers: { "Content-Type": "application/json" },

          body: JSON.stringify({

            model: model,

            contents: [{

              parts: [{

                text: promptText

              }]

            }]

          })

        });

        

        lastStatus = response.status;

        if (response.ok) {

          const resData = await response.json();

          if (resData.candidates && resData.candidates[0] && resData.candidates[0].content && resData.candidates[0].content.parts[0]) {

            const text = resData.candidates[0].content.parts[0].text;
            if (text.includes('Dedicated AI Service Unavailable') || text.includes('experiencing heavy load')) {
              success = false;
            } else {
              replyText = text;
              success = true;
              break;
            }

          }

        }

      } catch (err) {

        console.error(err);

      }

    }

    

    if (loadingEl.parentNode) container.removeChild(loadingEl);

    

    const replyEl = document.createElement("div");

    replyEl.className = "drona-message ai";

    

    if (success) {

      let formattedText = replyText

        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')

        .replace(/\*(.*?)\*/g, '<em>$1</em>')

        .replace(/`([^`\n]+)`/g, '<code style="background-color:rgba(255,255,255,0.05); padding:2px 4px; border-radius:4px;">$1</code>')

        .replace(/\n/g, '<br/>');

      replyEl.innerHTML = parseWikiLinks(formattedText);

      

      if (window.MathJax && window.MathJax.typesetPromise) {

        window.MathJax.typesetPromise([replyEl]).catch(err => console.warn("MathJax error:", err));

      }

    } else {

      if (lastStatus === 429) {

        replyEl.innerHTML = "<span style='color:var(--warning);'> AI Quota Exhausted: The Gemini free-tier quota is temporarily fully utilized. Please try again in a few minutes or switch model settings.</span>";

      } else if (lastStatus === 403) {

        replyEl.innerHTML = "<span style='color:var(--danger);'> Forbidden: The server's API key is inactive or invalid. Please contact the administrator.</span>";

      } else if (lastStatus === 413) {

        replyEl.innerHTML = "<span style='color:var(--danger);'> Request Too Large: The request payload exceeds the allowed limits.</span>";

      } else {

        replyEl.textContent = "Sorry, I am unable to connect to the doubt-solving engine right now. Please check your internet connection or try again later.";

      }

    }

    

    container.appendChild(replyEl);

    container.scrollTop = container.scrollHeight;

    

    if (window.MathJax && typeof window.MathJax.typeset === 'function') {

      window.MathJax.typeset();

    }

  } catch (e) {

    console.error(e);

    if (loadingEl.parentNode) container.removeChild(loadingEl);

    const replyEl = document.createElement("div");

    replyEl.className = "drona-message ai";

    replyEl.textContent = "An error occurred. Please try again.";

    container.appendChild(replyEl);

    container.scrollTop = container.scrollHeight;

  }

}



window.toggleChatbot = toggleChatbot;

window.sendChatbotMessage = sendChatbotMessage;



function toggleCustomPageInput() {

  const select = document.getElementById("ai-paper-page-preset");

  const container = document.getElementById("ai-paper-custom-range-container");

  if (select && container) {

    container.style.display = select.value === "custom" ? "flex" : "none";

  }

}

window.toggleCustomPageInput = toggleCustomPageInput;



function initAiPaperSolver() {

  const solvePaperBtn = document.getElementById("ai-solve-paper-btn");

  const paperUpload = document.getElementById("ai-paper-upload");

  const paperResultArea = document.getElementById("paper-solver-result-area");

  

  if (solvePaperBtn && paperUpload && paperResultArea) {

    solvePaperBtn.addEventListener("click", async () => {

      const file = paperUpload.files[0];

      if (!file) {

        alert("Please select a PDF file first.");

        return;

      }

      if (typeof deductTokens === 'function') {

        if (!deductTokens(5000)) return;

      }

      

      const preset = document.getElementById("ai-paper-page-preset") ? document.getElementById("ai-paper-page-preset").value : "1-5";

      let pageText = "";

      let statusLabel = "";

      if (preset === "all") {

        pageText = "Scan the entire document page-by-page and solve all questions sequentially.";

        statusLabel = "All Pages";

      } else if (preset === "custom") {

        const start = document.getElementById("ai-paper-start-page").value || 1;

        const end = document.getElementById("ai-paper-end-page").value || 5;

        pageText = `IMPORTANT: Only extract and solve the questions found on pages ${start} to ${end} of this PDF. Ignore other pages.`;

        statusLabel = `Pages ${start} to ${end}`;

      } else {

        const [start, end] = preset.split("-");

        pageText = `IMPORTANT: Only extract and solve the questions found on pages ${start} to ${end} of this PDF. Ignore other pages.`;

        statusLabel = `Pages ${start} to ${end}`;

      }

      

      paperResultArea.style.display = "block";

      paperResultArea.className = "ai-response-area loading";

      paperResultArea.innerHTML = `

        <div style="display:flex; justify-content:center; align-items:center; flex-direction:column; padding: 40px 0;">

          <div style="border: 4px solid rgba(255,255,255,0.1); border-top: 4px solid var(--accent); border-radius: 50%; width: 40px; height: 40px; animation: spin 1s linear infinite; margin-bottom: 16px;"></div>

          <p style="color:var(--text-secondary); font-size:0.95rem;">Reading and solving ${statusLabel} of the exam paper... This may take up to a minute.</p>

        </div>

      `;

      

      const fastAnswerKey = document.getElementById("ai-paper-no-explanation") ? document.getElementById("ai-paper-no-explanation").checked : true;

      let promptText = "";

      if (fastAnswerKey) {

        promptText = `You are given a multi-page PDF of a defence exam paper. ${pageText} For each question, extract the question number and the correct answer option (a, b, c, or d). You MUST output ONLY the question number and the correct option (e.g., 'Question 1: (c)', 'Question 2: (a)', etc.). Do NOT write any explanations, question text, options, or other text whatsoever. This is critical to fit all questions within the output limit. Format as a clean markdown list or table.`;

      } else {

        promptText = `You are given a multi-page PDF of a defence exam paper. ${pageText} For each question, provide the question text, options (a, b, c, d), the correct answer, and a brief one-sentence step-by-step mathematical explanation. Keep the explanations extremely brief so we can fit all questions in that range within the output limits. Format the response beautifully using Markdown with clear heading structures.`;

      }



      const reader = new FileReader();

      reader.onload = async () => {

        try {

          const base64Data = reader.result.split(',')[1];

          const modelsToTry = ["gemini-1.5-flash", "gemini-2.5-flash", "gemini-3.1-flash-lite", "gemini-2.0-flash", "gemini-1.5-flash", "gemini-1.5-pro"];

          let success = false;

          let resultText = "";

          let lastStatus = 0;

          

          for (const model of modelsToTry) {

            try {

              const response = await fetch('/api/gemini', {

                method: "POST",

                headers: { "Content-Type": "application/json" },

                body: JSON.stringify({

                  model: model,

                  contents: [{

                    parts: [

                      {

                        inlineData: {

                          mimeType: "application/pdf",

                          data: base64Data

                        }

                      },

                      {

                        text: promptText

                      }

                    ]

                  }]

                })

              });

              

              lastStatus = response.status;

              if (response.ok) {

                const resData = await response.json();

                if (resData.candidates && resData.candidates[0] && resData.candidates[0].content && resData.candidates[0].content.parts[0]) {

                  resultText = resData.candidates[0].content.parts[0].text;

                  success = true;

                  break;

                }

              }

            } catch (e) {

              console.error(e);

            }

          }

          

          if (success) {

            paperResultArea.className = "ai-response-area";

            let html = resultText

              .replace(/^# (.*$)/gim, '<h1 style="color: var(--accent); font-family:var(--font-logo); margin-bottom:12px;">$1</h1>')

              .replace(/^## (.*$)/gim, '<h2 style="color:var(--accent); font-family:var(--font-logo); margin-top:20px; margin-bottom:8px;">$1</h2>')

              .replace(/^### (.*$)/gim, '<h3 style="color:var(--accent-dark); margin-top:16px; margin-bottom:6px;">$1</h3>')

              .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')

              .replace(/\*(.*?)\*/g, '<em>$1</em>')

              .replace(/`([^`\n]+)`/g, '<code style="background-color:rgba(255,255,255,0.05); padding:2px 6px; border-radius:4px; font-family:var(--font-mono); font-size:0.9rem;">$1</code>')

              .replace(/^\s*-\s+(.*$)/gim, '<li style="margin-left:20px; color:var(--text-secondary); margin-bottom:6px;">$1</li>')

              .replace(/^\s*\d+\.\s+(.*$)/gim, '<li style="margin-left:20px; color:var(--text-secondary); margin-bottom:6px; list-style-type: decimal;">$1</li>')

              .replace(/\n/g, '<br/>');

              

            paperResultArea.innerHTML = `

              <div style="border-bottom:1px solid var(--border); padding-bottom:12px; margin-bottom:20px; display:flex; justify-content:space-between; align-items:center;">

                <h3 style="font-family:var(--font-logo); color: var(--accent);">STEP-BY-STEP EXAM SOLUTIONS</h3>

                <span style="font-size:0.75rem; color:var(--text-muted); font-family:var(--font-mono)">Gemini AI Solver</span>

              </div>

              <div style="line-height:1.6; font-size:0.95rem; color:var(--text-primary);">

                ${html}

              </div>

            `;

            

            if (window.MathJax && typeof window.MathJax.typeset === 'function') {

              window.MathJax.typeset();

            }

          } else {

            let errorMsgDetail = "The request timed out or the API is busy.";

            let proTip = "If you are uploading a large scanned PDF (e.g. 10MB+ or 100+ questions), the process can exceed the network timeout limit. Try splitting the PDF into a smaller selection of pages (e.g., 5-10 pages) for extremely fast, reliable solving!";

            if (lastStatus === 429) {

              errorMsgDetail = "Gemini API quota exhausted. The daily limit has been exceeded. Please switch model/tier or try again later.";

            } else if (lastStatus === 403) {

              errorMsgDetail = "Access Forbidden: The backend API key is invalid or inactive. Please verify API key configuration.";

            } else if (lastStatus === 413) {

              errorMsgDetail = "Payload Too Large: The file upload size exceeds the 50MB limit allowed by the proxy server.";

              proTip = "Please reduce the file size or compile it with fewer pages before uploading.";

            }

            

            paperResultArea.className = "ai-response-area error";

            paperResultArea.innerHTML = `

              <div style="color:var(--danger); padding:20px; text-align:center;">

                <span style="font-size:2rem;"></span>

                <p style="margin-top:10px; font-weight:600;">Failed to solve paper with Gemini AI.</p>

                <p style="font-size:0.85rem; color:var(--text-secondary); margin-top:4px;">${errorMsgDetail}</p>

                <p style="font-size:0.8rem; color:var(--text-muted); margin-top:8px; background:rgba(255,255,255,0.03); padding:8px; border-radius:4px; display:inline-block; border:1px solid rgba(255,255,255,0.05);"><strong> Pro-Tip:</strong> ${proTip}</p>

              </div>

            `;

          }

        } catch (err) {

          console.error(err);

          paperResultArea.className = "ai-response-area error";

          paperResultArea.innerHTML = `<div style="color:var(--danger); padding:20px; text-align:center;">Error parsing file. Please check if the file is a valid PDF.</div>`;

        }

      };

      reader.readAsDataURL(file);

    });

  }

  

  const solveDoubtBtn = document.getElementById("ai-solve-btn");

  if (solveDoubtBtn) {

    solveDoubtBtn.addEventListener("click", () => {

      const inputVal = document.getElementById("ai-custom-topic-input").value.trim();

      if (!inputVal) {

        alert("Please enter a concept or doubt to solve.");

        return;

      }

      

      const panel = document.getElementById("dronacharya-panel");

      if (panel && !panel.classList.contains("active")) {

        panel.classList.add("active");

      }

      

      const chatbotInput = document.getElementById("drona-input");

      if (chatbotInput) {

        chatbotInput.value = `Can you explain: ${inputVal}`;

        sendDronaQuery();

      }

    });

  

  // OMR/Answer Sheet Evaluator logic

  const evaluateOmrBtn = document.getElementById("ai-evaluate-omr-btn");

  const omrUpload = document.getElementById("ai-omr-upload");

  const omrResultArea = document.getElementById("omr-evaluation-result-area");

  

  if (evaluateOmrBtn && omrUpload && omrResultArea) {

    evaluateOmrBtn.addEventListener("click", async () => {

      const file = omrUpload.files[0];

      const omrText = document.getElementById("ai-omr-text") ? document.getElementById("ai-omr-text").value.trim() : "";

      

      if (!file && !omrText) {

        alert("Please select a PDF/Image scan OR type your answers in the text area.");

        return;

      }

      if (typeof deductTokens === 'function') {

        if (!deductTokens(4000)) return;

      }

      

      const examName = document.getElementById("ai-eval-exam-name").value.trim();

      if (!examName) {

        alert("Please specify the Target Exam Name (e.g., CDS 1 2026).");

        return;

      }

      

      const subjectType = document.getElementById("ai-eval-subject").value;

      

      omrResultArea.style.display = "block";

      omrResultArea.className = "ai-response-area loading";

      omrResultArea.innerHTML = `

        <div style="display:flex; justify-content:center; align-items:center; flex-direction:column; padding: 40px 0;">

          <div style="border: 4px solid rgba(255,255,255,0.1); border-top: 4px solid var(--accent); border-radius: 50%; width: 40px; height: 40px; animation: spin 1s linear infinite; margin-bottom: 16px;"></div>

          <p style="color:var(--text-secondary); font-size:0.95rem;">Uploading answer sheet and initiating grading report for ${examName} (${subjectType})... This may take up to a minute.</p>

        </div>

      `;

      

      const promptText = `You are the Official UPSC Exam Grading System for NDA, CDS, and AFCAT exams.

You are given:

1. Target Exam: "${examName}"

2. Subject / Paper Type: "${subjectType}"

3. An uploaded document (which may be a formal OMR bubble sheet OR a scanned handwritten list of answers on regular paper) OR a manually typed text list below.



If a text list is provided below, use it. Otherwise, carefully read the candidate's answers from the uploaded document page-by-page. If the document is a handwritten list (like "1-a", "2: c", etc.), use your OCR vision to accurately extract the chosen option for each question number.

Manually Typed Answers (if any):

${omrText ? omrText : "None provided"}



Your task is to:

1. Identify the correct answers for the "${examName}" - "${subjectType}" paper. Rely on your pre-trained knowledge base of UPSC papers and national examinations to fetch/retrieve the official answer key for "${examName}" - "${subjectType}". If you do not have the exact key, generate a highly realistic, accurate expert-level answer key for this specific paper.

2. Read the candidate's answers from the uploaded document page-by-page. Extract the chosen options (a, b, c, or d) for each question number.

3. Compare the candidate's answers against the official answer key.

4. Calculate the performance metrics based on the official marking schemes:

   - **NDA Mathematics**: +2.5 marks for correct, -0.83 marks for incorrect.

   - **NDA General Ability Test (GAT)**: +4.0 marks for correct, -1.33 marks for incorrect.

   - **CDS (Maths, English, or General Knowledge)**: +1.0 marks for correct, -0.33 marks for incorrect.

   - **AFCAT**: +3.0 marks for correct, -1.0 marks for incorrect.

   - Unattempted questions: 0 marks.



Produce a beautiful, production-ready grading report in HTML. The output should be raw, styled HTML. Do NOT wrap it in a markdown block. Use these classes for styling (which fit the application's CSS system):

- Header container with class "panel result-card" containing the Exam Name, Subject, Candidate Net Score, and Qualification Verdict.

- A summary table with class "result-table" displaying:

  * Total Questions

  * Attempted Questions

  * Correct Answers

  * Incorrect Answers

  * Accuracy (%)

  * Final Net Score (out of max possible marks)

- A detailed question-by-question breakdown table with columns:

  * Question Number

  * Candidate Option

  * Correct Option

  * Status (use styled badges: e.g., <span style="color:var(--accent); font-weight:600;">CORRECT</span>, <span style="color:var(--danger); font-weight:600;">INCORRECT</span>, or <span style="color:var(--text-muted);">UNATTEMPTED</span>)

  * Short explanation or correct answer details.



Ensure the design is clean, readable, premium, and uses variables like var(--accent), var(--danger), var(--warning), var(--text-primary), var(--text-secondary), etc. Do NOT use any emojis or pictorial symbols anywhere in the HTML report. Keep it completely emoji-free and professional.`;



      const executeEvaluation = async (base64Data = null, fileMime = null) => {

        try {

          const modelsToTry = ["gemini-1.5-flash", "gemini-2.5-flash", "gemini-3.1-flash-lite", "gemini-2.0-flash", "gemini-1.5-flash", "gemini-1.5-pro"];

          let success = false;

          let resultText = "";

          let lastStatus = 0;

          

          for (const model of modelsToTry) {

            try {

              const parts = [];

              if (base64Data && fileMime) {

                parts.push({

                  inlineData: {

                    mimeType: fileMime,

                    data: base64Data

                  }

                });

              }

              parts.push({ text: promptText });

              

              const response = await fetch('/api/gemini', {

                method: "POST",

                headers: { "Content-Type": "application/json" },

                body: JSON.stringify({

                  model: model,

                  contents: [{ parts }]

                })

              });

              

              lastStatus = response.status;

              if (response.ok) {

                const resData = await response.json();

                if (resData.candidates && resData.candidates[0] && resData.candidates[0].content && resData.candidates[0].content.parts[0]) {

                  resultText = resData.candidates[0].content.parts[0].text;

                  success = true;

                  break;

                }

              }

            } catch (e) {

              console.error(e);

            }

          }

          

          if (success) {

            omrResultArea.className = "ai-response-area";

            let htmlContent = resultText.trim();

            if (htmlContent.startsWith("```html")) {

              htmlContent = htmlContent.substring(7);

            } else if (htmlContent.startsWith("```")) {

              htmlContent = htmlContent.substring(3);

            }

            if (htmlContent.endsWith("```")) {

              htmlContent = htmlContent.substring(0, htmlContent.length - 3);

            }

            htmlContent = htmlContent.trim();

            

            omrResultArea.innerHTML = `

              <div style="border-bottom:1px solid var(--border); padding-bottom:12px; margin-bottom:20px; display:flex; justify-content:space-between; align-items:center;">

                <h3 style="font-family:var(--font-logo); color: var(--accent);">OMR EVALUATION REPORT</h3>

                <span style="font-size:0.75rem; color:var(--text-muted); font-family:var(--font-mono)">Gemini Auto-Grade</span>

              </div>

              <div style="line-height:1.6; font-size:0.95rem; color:var(--text-primary);">

                ${htmlContent}

              </div>

            `;

            

            if (window.MathJax && typeof window.MathJax.typeset === 'function') {

              window.MathJax.typeset();

            }

          } else {

            let errorMsgDetail = "The request timed out or the API is busy.";

            let proTip = "Make sure the uploaded file is a clear scan and fits under the proxy limit.";

            if (lastStatus === 429) {

              errorMsgDetail = "Gemini API quota exhausted.";

            } else if (lastStatus === 403) {

              errorMsgDetail = "Access Forbidden: Invalid API key.";

            } else if (lastStatus === 413) {

              errorMsgDetail = "Payload Too Large: File exceeds 50MB proxy limit.";

            }

            

            omrResultArea.className = "ai-response-area error";

            omrResultArea.innerHTML = `

              <div style="color:var(--danger); padding:20px; text-align:center;">

                <span style="font-size:2rem;"></span>

                <p style="margin-top:10px; font-weight:600;">Failed to evaluate answer sheet.</p>

                <p style="font-size:0.85rem; color:var(--text-secondary); margin-top:4px;">${errorMsgDetail}</p>

                <p style="font-size:0.8rem; color:var(--text-muted); margin-top:8px; background:rgba(255,255,255,0.03); padding:8px; border-radius:4px; display:inline-block; border:1px solid rgba(255,255,255,0.05);"><strong> Pro-Tip:</strong> ${proTip}</p>

              </div>

            `;

          }

        } catch (err) {

          console.error(err);

          omrResultArea.className = "ai-response-area error";

          omrResultArea.innerHTML = `<div style="color:var(--danger); padding:20px; text-align:center;">Error processing answer sheet. Please try again.</div>`;

        }

      };

      

      if (file) {

        const reader = new FileReader();

        reader.onload = async () => {

          const base64Data = reader.result.split(',')[1];

          const fileMime = file.type || "application/pdf";

          await executeEvaluation(base64Data, fileMime);

        };

        reader.readAsDataURL(file);

      } else {

        await executeEvaluation();

      }

    });

  }

}

}



// Dynamic Profile editing

function initUserProfile() {

  const profileDiv = document.querySelector(".user-profile-widget") || document.querySelector(".user-profile");

  const avatarDiv = document.getElementById("profile-avatar") || document.getElementById("user-avatar");

  const nameDiv = document.getElementById("profile-branch") || document.querySelector(".user-name");

  const rankDiv = document.getElementById("profile-rank") || document.getElementById("user-rank");

  

  if (!profileDiv || !avatarDiv || !nameDiv || !rankDiv) return;

  

  // Load saved profile

  const savedName = localStorage.getItem("tac_user_name") || "Defence Cadet";

  const savedRank = localStorage.getItem("tac_user_rank") || "Lieutenant";

  

  nameDiv.textContent = savedName;

  rankDiv.textContent = savedRank;

  

  // Calculate initials for avatar

  const initials = savedName.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();

  avatarDiv.textContent = initials || "CD";

  

  profileDiv.addEventListener("click", () => {

    const newName = prompt("Enter your Name:", nameDiv.textContent);

    if (newName === null) return;

    const cleanName = newName.trim();

    if (!cleanName) return;

    

    const newRank = prompt("Enter your Rank (e.g. Lieutenant, Captain, Major):", rankDiv.textContent);

    if (newRank === null) return;

    const cleanRank = newRank.trim();

    if (!cleanRank) return;

    

    localStorage.setItem("tac_user_name", cleanName);

    localStorage.setItem("tac_user_rank", cleanRank);

    

    nameDiv.textContent = cleanName;

    rankDiv.textContent = cleanRank;

    avatarDiv.textContent = cleanName.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();

  });

}





// ==========================================

// ==========================================

// 12. CURRENT AFFAIRS REFRESHER & COUNTDOWN TIMER

// ==========================================



function refreshCurrentAffairs(isNdaOrCds = false) {

  console.log(" Tactical Intelligence Update: Shuffling and resetting current affairs...");

  

  if (isNdaOrCds) {

    console.log(" Post-Exam Prep Cycle logic triggered. Erasing CA before September 2026.");

    const oldMonths = ["January 2026", "February 2026", "March 2026", "April 2026", "May 2026", "June 2026", "July 2026", "August 2026"];

    let erasedCount = 0;

    oldMonths.forEach(m => {

      if (window.CURRENT_AFFAIRS_DB[m]) {

        delete window.CURRENT_AFFAIRS_DB[m];

        erasedCount++;

      }

    });

    

    // Show a visual alert of the cleanup

    setTimeout(() => {

      alert(" ⚠️ Post-Exam Cycle Initiated!\n\nOutdated current affairs (prior to September 2026) have been cleared.\nYour study path is now updated with the next cycle's current affairs.");

    }, 500);

  }

  

  // 1. Fisher-Yates Shuffle current affairs items inside each month

  for (const month in window.CURRENT_AFFAIRS_DB) {

    const list = window.CURRENT_AFFAIRS_DB[month];

    if (Array.isArray(list)) {

      for (let i = list.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [list[i], list[j]] = [list[j], list[i]];

      }

    }

  }

  

  // 2. Clear any answered styled buttons or correct states if rendered in the DOM

  const pane = document.getElementById("ca-content-pane");

  if (pane) {

    pane.querySelectorAll(".solution-explanation").forEach(div => {

      div.style.display = "none";

    });

    pane.querySelectorAll("button").forEach(btn => {

      btn.disabled = false;

      btn.style.opacity = "1";

      btn.style.borderColor = "";

      btn.style.backgroundColor = "";

      btn.style.color = "";

    });

  }



  // 3. Re-render Current Affairs Hub if currently viewed

  const caScreen = document.getElementById("screen-current-affairs");

  if (caScreen && caScreen.classList.contains("active")) {

    renderCurrentAffairsHub();

  }

  

  // 4. Show a visual feedback toast or system alert

  const toast = document.createElement("div");

  toast.className = "glow panel";

  toast.style.position = "fixed";

  toast.style.bottom = "24px";

  toast.style.right = "24px";

  toast.style.zIndex = "1000";

  toast.style.borderLeft = "4px solid var(--accent)";

  toast.style.padding = "16px 24px";

  toast.style.background = "var(--bg-secondary)";

  toast.style.boxShadow = "var(--shadow-lg)";

  toast.style.borderRadius = "8px";

  toast.style.fontSize = "0.9rem";

  toast.style.display = "flex";

  toast.style.alignItems = "center";

  toast.style.gap = "10px";

  toast.style.animation = "fadeIn 0.3s ease-out";

  toast.innerHTML = `

    <span style="font-size:1.2rem;"></span>

    <div>

      <div style="font-weight:600; color:var(--text-primary);">Tactical Intelligence Refreshed</div>

      <div style="font-size:0.75rem; color:var(--text-secondary); margin-top:2px;">Current affairs facts & test questions scrambled.</div>

    </div>

  `;

  document.body.appendChild(toast);

  setTimeout(() => {

    toast.style.animation = "fadeIn 0.3s ease-in reverse";

    setTimeout(() => toast.remove(), 300);

  }, 4000);

}



function initCountdownTimer() {

  const selector = document.getElementById("countdown-exam-selector");

  const display = document.getElementById("sidebar-countdown-timer");

  if (!selector || !display) return;



  const exams = {

    afcat: { name: "AFCAT 1 2027", date: new Date("2027-01-31T10:00:00+05:30").getTime(), dateLabel: "31 Jan 2027" },

    nda: { name: "NDA 1 2027", date: new Date("2027-04-11T10:00:00+05:30").getTime(), dateLabel: "11 Apr 2027" },

    cds: { name: "CDS 1 2027", date: new Date("2027-04-11T09:00:00+05:30").getTime(), dateLabel: "11 Apr 2027" }

  };



  // Hide native select dropdown

  selector.style.display = "none";



  // Build custom dropdown container

  const customContainer = document.createElement("div");

  customContainer.id = "custom-exam-dropdown-container";

  customContainer.style.cssText = "position: relative; width: 100%; margin-bottom: 10px;";



  const customBtn = document.createElement("div");

  customBtn.id = "custom-exam-dropdown-btn";

  customBtn.style.cssText = `

    width: 100%;

    padding: 8px 12px;

    border-radius: 6px;

    background-color: var(--bg-primary);

    border: 1px solid var(--border);

    color: var(--text-primary);

    font-size: 0.82rem;

    font-family: var(--font-main);

    cursor: pointer;

    display: flex;

    align-items: center;

    justify-content: space-between;

    box-sizing: border-box;

    transition: all 0.2s ease;

  `;



  const customList = document.createElement("div");

  customList.id = "custom-exam-dropdown-list";

  customList.style.cssText = `

    display: none;

    position: absolute;

    top: calc(100% + 4px);

    left: 0;

    width: 100%;

    background-color: #111827;

    border: 1px solid rgba(255, 255, 255, 0.1);

    border-radius: 6px;

    box-shadow: 0 10px 15px -3px rgba(0,0,0,0.5);

    z-index: 100;

    overflow: hidden;

    box-sizing: border-box;

  `;



  customContainer.appendChild(customBtn);

  customContainer.appendChild(customList);

  selector.parentNode.insertBefore(customContainer, selector);



  // Helper to resolve colors and labels dynamically

  const getExamData = (val) => {

    let color = "#ffffff";

    let name = "Nearest Exam (Auto)";

    if (val === "afcat") {

      color = "#38bdf8"; // sky blue

      name = "AFCAT 1 2027";

    } else if (val === "cds") {

      color = "#87a96b"; // olive green

      name = "CDS 1 2027";

    } else if (val === "nda") {

      color = "#ffffff";

      name = "NDA 1 2027";

    } else if (val === "auto") {

      const nowVal = Date.now();

      let nearestKeyVal = "afcat";

      let minDiffVal = Infinity;

      for (const [key, info] of Object.entries(exams)) {

        const diff = info.date - nowVal;

        if (diff > 0 && diff < minDiffVal) {

          minDiffVal = diff;

          nearestKeyVal = key;

        }

      }

      color = nearestKeyVal === "afcat" ? "#38bdf8" : (nearestKeyVal === "cds" ? "#87a96b" : "#ffffff");

      name = exams[nearestKeyVal].name + " (Nearest)";

    }

    return { color, name };

  };



  // Re-render custom dropdown state

  const renderCustomDropdown = () => {

    const currentVal = selector.value;

    const currentData = getExamData(currentVal);



    customBtn.innerHTML = `

      <div style="display: flex; align-items: center; gap: 8px;">

        <span style="width: 10px; height: 10px; border-radius: 50%; background-color: ${currentData.color}; display: inline-block; box-shadow: 0 0 6px ${currentData.color};"></span>

        <span>${currentData.name}</span>

      </div>

      <span style="font-size: 0.6rem; color: var(--text-muted);">▼</span>

    `;



    // Populate option panel items

    const options = ["auto", "afcat", "nda", "cds"];

    customList.innerHTML = options.map(opt => {

      const data = getExamData(opt);

      return `

        <div class="custom-dropdown-opt" data-val="${opt}" style="

          padding: 8px 12px;

          cursor: pointer;

          display: flex;

          align-items: center;

          gap: 8px;

          color: var(--text-secondary);

          font-size: 0.8rem;

          transition: background 0.2s ease;

        ">

          <span style="width: 10px; height: 10px; border-radius: 50%; background-color: ${data.color}; display: inline-block;"></span>

          <span>${data.name}</span>

        </div>

      `;

    }).join('');



    // Add option click events

    customList.querySelectorAll(".custom-dropdown-opt").forEach(optEl => {

      optEl.addEventListener("mouseenter", () => {

        optEl.style.backgroundColor = "rgba(255, 255, 255, 0.05)";

        optEl.style.color = "var(--text-primary)";

      });

      optEl.addEventListener("mouseleave", () => {

        optEl.style.backgroundColor = "transparent";

        optEl.style.color = "var(--text-secondary)";

      });

      optEl.addEventListener("click", () => {

        const val = optEl.getAttribute("data-val");

        selector.value = val;

        localStorage.setItem("tac_countdown_selection", val);

        renderCustomDropdown();

        customList.style.display = "none";

        selector.dispatchEvent(new Event("change"));

      });

    });

  };



  // Toggle dropdown visibility

  customBtn.addEventListener("click", (e) => {

    e.stopPropagation();

    const isVisible = customList.style.display === "block";

    customList.style.display = isVisible ? "none" : "block";

  });



  document.addEventListener("click", () => {

    customList.style.display = "none";

  });



  // Load target exam selection from localStorage if saved (default/lock AFCAT 1 2027 DEFCON 2)
  if (localStorage.getItem("tac_afcat_2027_defcon2_v4") !== "true") {
    localStorage.setItem("tac_countdown_selection", "afcat");
    localStorage.setItem("tac_afcat_2027_defcon2_v4", "true");
  }

  const savedSelection = localStorage.getItem("tac_countdown_selection") || "afcat";

  selector.value = savedSelection;

  renderCustomDropdown();



  selector.addEventListener("change", (e) => {

    localStorage.setItem("tac_countdown_selection", e.target.value);

    renderCustomDropdown();

    updateTimer();

  });



  function ensureAfcatBanners(nowMs) {
    if (typeof window.syncExamNotificationBanner === 'function') {
      window.syncExamNotificationBanner(nowMs);
      return;
    }

    const now = typeof nowMs === 'number' ? nowMs : Date.now();
    const afcatDeadline = new Date("2026-12-18T23:59:59+05:30").getTime();
    const ndaCdsDeadline = new Date("2026-12-22T18:00:00+05:30").getTime();
    const afcatActive = now <= afcatDeadline;
    const ndaCdsActive = now < ndaCdsDeadline;

    const staleInnerBanner = document.getElementById('afcat-notification-banner');
    if (staleInnerBanner) {
      staleInnerBanner.remove();
    }

    let topBanner = document.getElementById('afcat-top-banner');
    const appCont = document.querySelector('.app-container');
    const landingCont = document.getElementById('landing-page-container');

    if (!afcatActive && !ndaCdsActive) {
      if (topBanner) topBanner.remove();
      if (document.body) document.body.classList.remove('has-exam-banner');
      if (appCont) appCont.style.removeProperty('padding-top');
      if (landingCont) landingCont.style.removeProperty('padding-top');
      return;
    }

    if (!topBanner && document.body) {
      topBanner = document.createElement('div');
      topBanner.id = 'afcat-top-banner';
      topBanner.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; min-height: 44px; background: linear-gradient(90deg, #0c4a6e 0%, #0284c7 50%, #0c4a6e 100%); color: #ffffff; display: flex; align-items: center; justify-content: center; gap: 12px; flex-wrap: wrap; padding: 8px 16px; box-sizing: border-box; z-index: 10001; border-bottom: 2px solid #38bdf8; box-shadow: 0 4px 15px rgba(2, 132, 199, 0.45); font-family: var(--font-header, Inter, system-ui, sans-serif); font-weight: 700; text-align: center;';
      document.body.insertBefore(topBanner, document.body.firstChild);
    }

    if (topBanner) {
      const desiredState = `${ndaCdsActive ? '1' : '0'}-${afcatActive ? '1' : '0'}`;
      if (topBanner.dataset.bannerState !== desiredState) {
        const textParts = [];
        const linkParts = [];
        if (ndaCdsActive) {
          textParts.push('⚪🟢 <strong>NDA 1 &amp; CDS 1 2027 Notification is OUT!</strong>');
          linkParts.push('<a href="https://upsconline.nic.in/" target="_blank" rel="noopener noreferrer" style="background: #fbbf24; color: #0f172a; padding: 4px 12px; border-radius: 4px; font-size: 0.78rem; font-weight: 800; text-decoration: none; letter-spacing: 0.5px; white-space: nowrap;">APPLY NDA / CDS &rarr;</a>');
        }
        if (afcatActive) {
          textParts.push('🔵 <strong>AFCAT 1 2027</strong> Form Active');
          linkParts.push('<a href="https://afcat.cdac.in/AFCAT/" target="_blank" rel="noopener noreferrer" style="background: rgba(255,255,255,0.16); color: #ffffff; border: 1px solid rgba(255,255,255,0.45); padding: 4px 10px; border-radius: 4px; font-size: 0.75rem; font-weight: 700; text-decoration: none; letter-spacing: 0.4px; white-space: nowrap;">AFCAT FORM &rarr;</a>');
        }
        topBanner.innerHTML =
          '<span style="background: #ef4444; color: #fff; font-size: 0.72rem; font-family: var(--font-mono, monospace); padding: 3px 8px; border-radius: 4px; letter-spacing: 1px; text-transform: uppercase; box-shadow: 0 0 8px rgba(239, 68, 68, 0.7);">DEFCON 2 ALERT</span>' +
          `<span style="font-size: 0.95rem; text-shadow: 1px 1px 2px rgba(0,0,0,0.5);">${textParts.join(' &nbsp;|&nbsp; ')}</span>` +
          linkParts.join('');
        topBanner.dataset.bannerState = desiredState;
      }
      topBanner.classList.remove('banner-hidden');
      topBanner.style.display = 'flex';
      if (document.body) document.body.classList.add('has-exam-banner');
      const bannerH = topBanner.offsetHeight;
      if (bannerH > 0) {
        const padPx = `${bannerH + 2}px`;
        if (appCont) appCont.style.setProperty('padding-top', padPx, 'important');
        if (landingCont) landingCont.style.setProperty('padding-top', padPx, 'important');
      }
    }
  }

  function updateTimer() {

    const now = Date.now();

    let targetKey = selector.value;



    if (targetKey === "auto") {

      // Find the nearest future exam

      let nearestKey = "afcat";

      let minDiff = Infinity;

      for (const [key, info] of Object.entries(exams)) {

        const diff = info.date - now;

        if (diff > 0 && diff < minDiff) {

          minDiff = diff;

          nearestKey = key;

        }

      }

      targetKey = nearestKey;

    }



    const targetExam = exams[targetKey] || exams.afcat;
    const distance = targetExam.date - now;
    const dateEl = document.getElementById("sidebar-countdown-date");
    if (dateEl && targetExam.dateLabel) {
      dateEl.textContent = `Exam Date: ${targetExam.dateLabel}`;
    }

    let defconText, defconSubtitle, defconClass;

    if (distance <= 0) {
      display.innerText = "MISSION ACTIVE";
      display.style.color = "var(--danger)";
      defconText = "DEFCON 1";
      defconSubtitle = `EXAM DAY • ${targetExam.dateLabel}`;
      defconClass = "metric-card defcon-state-1";
    } else {
      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      const dStr = days.toString().padStart(2, '0');
      const hStr = hours.toString().padStart(2, '0');
      const mStr = minutes.toString().padStart(2, '0');
      const sStr = seconds.toString().padStart(2, '0');

      display.innerText = `${dStr}d : ${hStr}h : ${mStr}m : ${sStr}s`;
      display.style.color = "var(--danger)";

      const daysRemaining = distance / (1000 * 60 * 60 * 24);
      if (daysRemaining <= 30) {
        defconText = "DEFCON 3";
        defconSubtitle = `HIGH READINESS • ${targetExam.dateLabel}`;
        defconClass = "metric-card defcon-state-3";
      } else {
        defconText = "DEFCON 2";
        defconSubtitle = `APPLICATION PHASE • ${targetExam.dateLabel}`;
        defconClass = "metric-card defcon-state-2";
      }
    }

    const defconCard = document.getElementById('defcon-card');

    if (defconCard) {

      document.getElementById('defcon-level').textContent = defconText;

      document.getElementById('defcon-exam-name').textContent = targetExam.name;

      document.getElementById('defcon-subtitle').textContent = defconSubtitle;

      defconCard.className = defconClass;

    }

    ensureAfcatBanners(now);

  }



  // Update immediately and then run interval

  updateTimer();

  setInterval(updateTimer, 1000);

}





// ==========================================

// HASH ROUTING LOGIC

// ==========================================

window.handleRoute = function() {

    let hash = window.location.hash.replace('#', '');

    if (!hash) hash = 'dashboard';

    

    const parts = hash.split('/');

    const screenId = parts[0];

    

    // Call switchScreen without pushing state

    switchScreen(screenId, false);

    

    if (screenId === 'notes') {

        if (parts.length === 4) {

            // #notes/subjectId/chapterId/topicId

            const subjectId = parts[1];

            const chapterId = parts[2];

            const topicId = parts[3];

            

            selectedSubjectId = subjectId;

            selectedChapterId = chapterId;

            selectedTopicId = topicId;

            

            const subjectsView = document.getElementById('notes-view-subjects');

            const chaptersView = document.getElementById('notes-view-chapters');

            const contentView = document.getElementById('notes-view-content');

            if (subjectsView) subjectsView.style.display = 'none';

            if (chaptersView) chaptersView.style.display = 'none';

            if (contentView) contentView.style.display = 'block';

            

            renderTopicView(subjectId, chapterId, topicId);

            renderNotesBrowser();

            if (typeof updateBreadcrumbs === 'function') updateBreadcrumbs();

        } else if (parts.length === 2) {

            // #notes/subjectId

            window.openNotesSubject(parts[1], false);

        } else {

            // #notes

            window.backToNotesSubjects(false);

        }

    } else if (screenId === 'cbt-mock-hub') {

        if (parts.length === 2) {

            window.openCbtExam(parts[1], false);

        } else {

            window.backToCbtExams(false);

        }

    } else if (screenId === 'vocab-builder') {

        if (parts.length === 2) {

            window.openVocabMode(parts[1], false);

        } else {

            window.backToVocabModes(false);

        }

    }

};



window.addEventListener('hashchange', window.handleRoute);



// ==========================================

// 13. APP RUN SUITE - INITIALIZATION

// ==========================================



document.addEventListener("DOMContentLoaded", () => {

  initSupabaseData();

  initAppState();

  initUserProfile();

  initCountdownTimer();

  initTokenManager();

  

// Removed duplicate function from DOMContentLoaded

  initMotivationOfTheDay();

  if (window.location.hash && window.location.hash !== '#' && window.location.hash !== '#dashboard') {

    if (typeof window.handleRoute === 'function') {

      window.handleRoute();

    } else {

      switchScreen("dashboard");

    }

  } else {

    switchScreen("dashboard");

  }

  initAiPaperSolver();

  initWeeklyPlanner();

  

  // Search Input for Notes & Formulas screen

  const searchInput = document.getElementById("notes-search-input");

  if (searchInput) {

    searchInput.addEventListener("input", (e) => {

      notesSearchQuery = e.target.value;

      renderNotesBrowser();

    });

  }

  

  // Exam Tag Filters binding

  document.querySelectorAll('.exam-tag-filter').forEach(btn => {

    btn.addEventListener("click", () => {

      document.querySelectorAll('.exam-tag-filter').forEach(b => {

        b.classList.remove("active");

        b.style.background = "transparent";

        b.style.color = "";

      });

      btn.classList.add("active");

      

      const tag = btn.getAttribute("data-exam-tag");

      currentExamTagFilter = tag;

      

      // Highlight selection based on exam color code

      if (tag === 'NDA') {

        btn.style.background = 'rgba(239, 68, 68, 0.15)';

        btn.style.color = '#ef4444';

      } else if (tag === 'CDS') {

        btn.style.background = 'rgba(59, 130, 246, 0.15)';

        btn.style.color = '#3b82f6';

      } else if (tag === 'AFCAT') {

        btn.style.background = 'rgba(234, 179, 8, 0.15)';

        btn.style.color = '#eab308';

      } else {

        btn.style.background = 'rgba(255, 255, 255, 0.1)';

        btn.style.color = 'var(--text-primary)';

      }

      

      renderNotesBrowser();

    });

  });

});





function togglePaperSolverMode(mode) {

  const solveContainer = document.getElementById("panel-solve-paper-container");

  const evalContainer = document.getElementById("panel-evaluate-omr-container");

  const btnSolve = document.getElementById("btn-mode-solve-paper");

  const btnEval = document.getElementById("btn-mode-evaluate-omr");

  

  if (!solveContainer || !evalContainer || !btnSolve || !btnEval) return;

  

  if (mode === "solve") {

    solveContainer.style.display = "block";

    evalContainer.style.display = "none";

    btnSolve.classList.add("active");

    btnEval.classList.remove("active");

  } else {

    solveContainer.style.display = "none";

    evalContainer.style.display = "block";

    btnSolve.classList.remove("active");

    btnEval.classList.add("active");

  }

}

window.togglePaperSolverMode = togglePaperSolverMode;





// ==========================================

// 14. TACTICAL AI TOKENS QUOTA MANAGER

// ==========================================

function initTokenManager() {

  const defaultQuota = 50000;

  const today = new Date().toDateString();

  

  let savedTokens = localStorage.getItem("tac_tokens_remaining");

  let savedDate = localStorage.getItem("tac_tokens_date");

  

  if (!savedDate || savedDate !== today) {

    savedTokens = defaultQuota;

    localStorage.setItem("tac_tokens_remaining", defaultQuota);

    localStorage.setItem("tac_tokens_date", today);

  } else {

    savedTokens = parseInt(savedTokens);

    if (isNaN(savedTokens)) savedTokens = defaultQuota;

  }

  

  updateTokenUI(savedTokens, defaultQuota);

}



function updateTokenUI(remaining, total = 50000) {

  const countDisplay = document.getElementById("sidebar-token-count");

  const barDisplay = document.getElementById("sidebar-token-bar");

  if (!countDisplay || !barDisplay) return;

  

  countDisplay.innerText = remaining.toLocaleString() + " / " + total.toLocaleString();

  const percent = (remaining / total) * 100;

  barDisplay.style.width = percent + "%";

  

  if (percent < 20) {

    barDisplay.style.background = "var(--danger)";

  } else if (percent < 50) {

    barDisplay.style.background = "var(--warning)";

  } else {

    barDisplay.style.background = "linear-gradient(90deg, var(--info), var(--accent))";

  }

}



function deductTokens(amount) {

  const defaultQuota = 50000;

  let remaining = parseInt(localStorage.getItem("tac_tokens_remaining"));

  if (isNaN(remaining)) remaining = defaultQuota;

  

  if (remaining < amount) {

    alert(" Insufficient Tactical Tokens!\n\nYour daily AI token quota is exhausted. Your operations quota will automatically reset tomorrow.");

    return false;

  }

  

  remaining -= amount;

  localStorage.setItem("tac_tokens_remaining", remaining);

  updateTokenUI(remaining, defaultQuota);

  return true;

}





// ==========================================

// 15. DYNAMIC CURRENT AFFAIRS VISITS VIEW

// ==========================================

function toggleCurrentAffairsMode(mode) {

  const monthlyContainer = document.getElementById("ca-monthly-feed-container");

  const visitsContainer  = document.getElementById("ca-visits-container");

  const ftaContainer     = document.getElementById("ca-fta-container");

  const datesContainer   = document.getElementById("ca-dates-container");

  const awardsContainer  = document.getElementById("ca-awards-container");

  const exercisesContainer = document.getElementById("ca-exercises-container");

  const sportsContainer  = document.getElementById("ca-sports-container");

  const sitrepContainer  = document.getElementById("ca-view-sitrep"); // newly added



  const btnMonthly = document.getElementById("btn-ca-mode-monthly");

  const btnVisits  = document.getElementById("btn-ca-mode-visits");

  const btnFta     = document.getElementById("btn-ca-mode-fta");

  const btnDates   = document.getElementById("btn-ca-mode-dates");

  const btnAwards  = document.getElementById("btn-ca-mode-awards");

  const btnExercises = document.getElementById("btn-ca-mode-exercises");

  const btnSports  = document.getElementById("btn-ca-mode-sports");

  const btnSitrep  = document.getElementById("btn-ca-mode-sitrep"); // newly added



  [monthlyContainer, visitsContainer, ftaContainer, datesContainer, awardsContainer, exercisesContainer, sportsContainer, sitrepContainer].forEach(el => { if (el) el.style.display = "none"; });

  

  [btnMonthly, btnVisits, btnFta, btnDates, btnAwards, btnExercises, btnSports, btnSitrep].forEach(btn => { 

    if (btn) {

      btn.classList.remove("active");

      btn.style.background = "rgba(255,255,255,0.05)";

      btn.style.border = "1px solid var(--border)";

    }

  });



  function activateBtn(btn) {

    if (btn) {

      btn.classList.add("active");

      btn.style.background = "rgba(34,197,94,0.1)";

      btn.style.border = "1px solid var(--accent)";

    }

  }



  if (mode === "monthly") {

    activateBtn(btnMonthly);

    if (monthlyContainer) monthlyContainer.style.display = "";

  } else if (mode === "sitrep") {

    activateBtn(btnSitrep);

    if (sitrepContainer) sitrepContainer.style.display = "block";

  } else if (mode === "visits") {

    activateBtn(btnVisits);

    if (visitsContainer) visitsContainer.style.display = "block";

    renderCaVisitsTable();

  } else if (mode === "fta") {

    activateBtn(btnFta);

    if (ftaContainer) ftaContainer.style.display = "block";

    renderCaFtaTable();

  } else if (mode === "dates") {

    activateBtn(btnDates);

    if (datesContainer) datesContainer.style.display = "block";

    renderCaDatesTable();

  } else if (mode === "awards") {

    activateBtn(btnAwards);

    if (awardsContainer) awardsContainer.style.display = "block";

    renderCaAwardsTable();

  

  } else if (mode === "sports") {

    activateBtn(btnSports);

    if (sportsContainer) sportsContainer.style.display = "block";

    renderCaSportsTable();

} else if (mode === "exercises") {

    activateBtn(btnExercises);

    if (exercisesContainer) exercisesContainer.style.display = "block";

    renderMilitaryExercisesDashboard();

  }

}

window.toggleCurrentAffairsMode = toggleCurrentAffairsMode;



window.generateDailySitrep = async function() {

  const container = document.getElementById("ca-sitrep-container");

  if (!container) return;

  const btn = document.getElementById("btn-generate-sitrep");



  container.style.display = "block";

  container.className = "panel loading";

  container.innerHTML = `

    <div style="text-align: center; margin: 40px 0;">

      <div class="cbt-spinner" style="border-color: var(--accent); border-top-color: transparent; width: 40px; height: 40px; border-width: 4px; margin: 0 auto 16px;"></div>

      <p style="color: var(--accent); font-family: var(--font-logo); font-weight: 600;">ESTABLISHING UPLINK TO DRONACHARYA AI...</p>

      <p style="color: var(--text-muted); font-size: 0.9rem;">Compiling global defense posture and geopolitical developments...</p>

    </div>

  `;

  if (btn) btn.disabled = true;



  const dateStr = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  const promptText = `You are Dronacharya AI, acting as a military intelligence briefer for Indian Defence Aspirants (NDA/CDS).

Today's date is ${dateStr}.

Generate a highly engaging, 5-minute "Situation Report" (SITREP) covering simulated or real recent developments in:

1. Indian Armed Forces (New acquisitions, deployments, or changes)

2. Global Geopolitics (Major international conflicts or treaties)

3. Defence Technology (Missiles, Space, Cyber)



Format the output cleanly in HTML (without markdown code blocks).

Use headings like <h3 style="color:var(--accent);">, paragraphs, and unordered lists.

Keep it strictly under 500 words, action-oriented, and highly relevant to UPSC defence exams.



At the very end of the report, include exactly 3 Multiple Choice Questions based on the SITREP you just generated, formatted as a simple HTML list with the answers bolded.`;



  try {

    const sitrepAbort = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    const sitrepTimeout = setTimeout(() => { if (sitrepAbort) sitrepAbort.abort(); }, 25000);

    const response = await fetch('/api/gemini', {

      method: 'POST',

      headers: { 'Content-Type': 'application/json' },

      body: JSON.stringify({ prompt: promptText, model: 'gemini-2.5-flash', contents: [{ parts: [{ text: promptText }] }] }),

      signal: sitrepAbort ? sitrepAbort.signal : undefined

    });

    clearTimeout(sitrepTimeout);

    if (!response.ok) throw new Error("API Error");

    const data = await response.json();

    

    // Clean up if AI hallucinates markdown

    let reportHtml = (data.candidates?.[0]?.content?.parts?.[0]?.text || data.text || "").replace(/\`\`\`html/g, "").replace(/\`\`\`/g, "").trim();

    // Proxy returns an empty JSON block + "_AI uplink failed_" marker when all providers are rate-limited
    if (!reportHtml || reportHtml.includes("_AI uplink failed") || reportHtml.length < 80) throw new Error("AI providers unavailable");



    container.className = "panel fade-in";

    container.innerHTML = `

      <div style="border-bottom: 1px dashed rgba(255,255,255,0.1); padding-bottom: 16px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center;">

        <span style="font-weight: bold; color: var(--accent); font-family: var(--font-mono); font-size: 0.85rem;">[ DAILY INTELLIGENCE BRIEFING ]</span>

        <span style="font-size: 0.85rem; color: var(--text-muted);">${dateStr}</span>

      </div>

      <div style="line-height: 1.8; font-size: 0.95rem; color: var(--text-primary);">

        ${reportHtml}

      </div>

    `;

  } catch (err) {

    console.warn("Sitrep AI unavailable, building offline brief:", err && err.message);

    container.className = "panel fade-in";

    container.innerHTML = buildOfflineSitrepHtml(dateStr);

  } finally {

    if (btn) btn.disabled = false;

  }

};



function buildOfflineSitrepHtml(dateStr) {
  const db = window.CURRENT_AFFAIRS_DB || {};
  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const toTime = k => { const [m, y] = k.split(' '); const mi = monthNames.indexOf(m); return mi < 0 ? -1 : (parseInt(y, 10) * 12 + mi); };
  const latestKey = Object.keys(db).filter(k => toTime(k) >= 0 && Array.isArray(db[k]) && db[k].length).sort((a, b) => toTime(b) - toTime(a))[0];
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  if (!latestKey) return `<p style="color: var(--warning);">Dronacharya AI is rate-limited and no offline intelligence is cached. Try again later.</p>`;

  const items = [...db[latestKey]].sort((a, b) => String(b.publicationDate || '').localeCompare(String(a.publicationDate || '')));
  const buckets = [
    { title: '🇮🇳 Indian Armed Forces', re: /defence|military|army|navy|naval|air force|appointment|exercise|procure|acquisition|security/i, list: [] },
    { title: '🌐 Geopolitics & International Relations', re: /foreign|international|geopolitic|summit|relations/i, list: [] },
    { title: '🚀 Defence Technology & Space', re: /tech|drdo|space|missile|cyber/i, list: [] },
    { title: '📰 National Affairs, Economy & Sports', re: /./, list: [] }
  ];
  items.forEach(it => { const b = buckets.find(bk => bk.re.test(((it.topic || '') + ' ' + (it.subtopic || '')))); if (b && b.list.length < 5) b.list.push(it); });

  const sections = buckets.filter(b => b.list.length).map(b => `
    <h3 style="color:var(--accent); margin-top: 18px;">${b.title}</h3>
    <ul style="padding-left: 18px;">${b.list.map(it => `
      <li style="margin-bottom: 10px;"><strong>${esc(it.text)}</strong>
        ${it.publicationDate ? `<span style="color: var(--text-muted); font-size: 0.8rem;"> · ${esc(it.publicationDate)}</span>` : ''}
        ${Array.isArray(it.upscHighlights) && it.upscHighlights[0] ? `<div style="color: var(--text-secondary); font-size: 0.88rem;">${esc(it.upscHighlights[0])}</div>` : ''}
      </li>`).join('')}
    </ul>`).join('');

  return `
    <div style="border-bottom: 1px dashed rgba(255,255,255,0.1); padding-bottom: 16px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;">
      <span style="font-weight: bold; color: var(--accent); font-family: var(--font-mono); font-size: 0.85rem;">[ DAILY INTELLIGENCE BRIEFING · OFFLINE CACHE ]</span>
      <span style="font-size: 0.85rem; color: var(--text-muted);">${dateStr}</span>
    </div>
    <p style="color: var(--warning); font-size: 0.82rem; margin-bottom: 8px;">Live AI uplink is rate-limited. Showing the latest verified intel from ${esc(latestKey)} (${items.length} reports). Open <a href="#" onclick="toggleCurrentAffairsMode('monthly'); return false;" style="color: var(--accent);">Monthly Feed</a> for full details &amp; MCQs.</p>
    <div style="line-height: 1.7; font-size: 0.95rem; color: var(--text-primary);">${sections}</div>`;
}

window.buildOfflineSitrepHtml = buildOfflineSitrepHtml;



let currentCaMode = 'monthly'; // default to Monthly Feed (works offline; SITREP needs AI)




let isFetchingMilitaryExercises = false;

let hasFetchedMilitaryExercises = false;



function fetchMilitaryExercises() {

  if (isFetchingMilitaryExercises || hasFetchedMilitaryExercises) return;

  isFetchingMilitaryExercises = true;

  

  fetch('/api/daily-military-exercises')

    .then(async res => {

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      return res.json();

    })

    .then(data => {

      // Overwrite global window variable only if non-empty object data is received

      if (data && typeof data === 'object' && !Array.isArray(data) && Object.keys(data).length > 0) {

        window.MILITARY_EXERCISES_LIVE = data;

      }

      isFetchingMilitaryExercises = false;

      hasFetchedMilitaryExercises = true;

      renderMilitaryExercisesDashboard();

    })

    .catch(err => {

      console.warn("Could not fetch latest military exercises from API, falling back to static data.js.", err);

      isFetchingMilitaryExercises = false;

      hasFetchedMilitaryExercises = true;

      renderMilitaryExercisesDashboard();

    });

}



let meCurrentPage = 1;

const ME_ITEMS_PER_PAGE = 9;

let currentMeData = [];



function escapeMeHtml(value) {

  return String(value ?? '')

    .replace(/&/g, '&amp;')

    .replace(/</g, '&lt;')

    .replace(/>/g, '&gt;')

    .replace(/"/g, '&quot;')

    .replace(/'/g, '&#39;');

}



function formatMeMonth(ex) {

  if (ex.month && String(ex.month).trim()) return String(ex.month).trim();

  const rawDate = ex.start_date || ex.end_date || ex.date;

  if (rawDate) {

    const parsed = new Date(rawDate);

    if (!Number.isNaN(parsed.getTime())) {

      return parsed.toLocaleString('en-US', { month: 'long', year: 'numeric' });

    }

  }

  return ex.year ? String(ex.year) : 'Not specified';

}



function formatMeLocation(loc) {

  if (typeof loc === 'string') {

    return loc.trim() || 'Not specified';

  }

  if (loc && typeof loc === 'object') {

    const parts = [loc.city, loc.state, loc.country].filter(p => p && String(p).trim());

    const base = parts.join(', ');

    if (base && loc.region) return `${base} (${loc.region})`;

    if (base) return base;

    if (loc.region) return String(loc.region).trim();

  }

  return 'Not specified';

}



function getMeUnitsEntries(ex) {

  const entries = [];

  if (ex.units_and_hardware && typeof ex.units_and_hardware === 'object') {

    Object.entries(ex.units_and_hardware).forEach(([nation, units]) => {

      if (Array.isArray(units) && units.length > 0) {

        entries.push({ label: nation, items: units });

      }

    });

  }

  if (entries.length === 0) {

    const indianList = [...(ex.indian_units || []), ...(ex.indian_service || []), ...(ex.equipment_used?.india || [])];

    const foreignList = [...(ex.foreign_units || []), ...(ex.foreign_services || []), ...(ex.equipment_used?.foreign || [])];

    if (indianList.length > 0) entries.push({ label: 'India', items: [...new Set(indianList)] });

    if (foreignList.length > 0) entries.push({ label: 'Foreign', items: [...new Set(foreignList)] });

  }

  return entries;

}



function formatMeUnitsHtml(ex) {

  const entries = getMeUnitsEntries(ex);

  if (entries.length === 0) return 'Not specified';

  return entries

    .map(({ label, items }) => `<span><strong>${escapeMeHtml(label)}:</strong> ${escapeMeHtml(items.join(', '))}</span>`)

    .join(' <span style="opacity:0.6;">|</span> ');

}



function getMeSortTimestamp(ex) {

  if (ex.end_date || ex.start_date) {

    const ts = Date.parse(ex.end_date || ex.start_date);

    if (!Number.isNaN(ts)) return ts;

  }

  if (ex.month) {

    const ts = Date.parse('1 ' + ex.month);

    if (!Number.isNaN(ts)) return ts;

  }

  if (ex.year) {

    const ts = Date.parse('1 January ' + ex.year);

    if (!Number.isNaN(ts)) return ts;

  }

  return 0;

}



function renderMilitaryExercisesDashboard() {

  const grid = document.getElementById("me-grid");

  const countEl = document.getElementById("me-results-count");

  if (!grid) return;



  if (!hasFetchedMilitaryExercises && !isFetchingMilitaryExercises) {

    grid.innerHTML = `<p style="color: var(--text-secondary); padding: 20px; grid-column: 1 / -1;">Fetching Latest Military Exercises Database...</p>`;

    fetchMilitaryExercises();

    return;

  }

  

  const liveData = window.MILITARY_EXERCISES_LIVE || (typeof MILITARY_EXERCISES_LIVE !== 'undefined' ? MILITARY_EXERCISES_LIVE : null);

  if (isFetchingMilitaryExercises && (!liveData || Object.keys(liveData).length === 0)) {

     return; 

  }



  // Flatten while preserving the conducted month key from liveData

  let allExercises = [];

  if (liveData) {

    for (const month in liveData) {

      if (Array.isArray(liveData[month])) {

        liveData[month].forEach(ex => {

          allExercises.push({ ...ex, month: ex.month || month });

        });

      }

    }

  }



  const filtered = allExercises;



  // Sort Descending chronologically by date / month

  filtered.sort((a, b) => getMeSortTimestamp(b) - getMeSortTimestamp(a));

  currentMeData = filtered;

  meCurrentPage = 1;

  

  if (countEl) countEl.textContent = `Showing ${filtered.length} exercises`;

  

  renderMePage();

}



function renderMePage() {

  const grid = document.getElementById("me-grid");

  const prevBtn = document.getElementById("btn-me-prev");

  const nextBtn = document.getElementById("btn-me-next");

  const pageInd = document.getElementById("me-page-indicator");

  

  grid.innerHTML = "";

  if (currentMeData.length === 0) {

    grid.innerHTML = `<p style="color: var(--text-secondary); padding: 20px; grid-column: 1 / -1;">No exercises match the selected filters.</p>`;

    prevBtn.style.display = "none"; nextBtn.style.display = "none"; pageInd.textContent = "";

    return;

  }



  const totalPages = Math.ceil(currentMeData.length / ME_ITEMS_PER_PAGE);

  if (meCurrentPage > totalPages) meCurrentPage = totalPages;

  if (meCurrentPage < 1) meCurrentPage = 1;



  const startIdx = (meCurrentPage - 1) * ME_ITEMS_PER_PAGE;

  const pageData = currentMeData.slice(startIdx, startIdx + ME_ITEMS_PER_PAGE);



  pageData.forEach(ex => {

    const card = document.createElement('div');

    card.className = "me-card glow";

    card.style.cssText = "background: var(--bg-tertiary); border: 1px solid var(--border); border-radius: 8px; padding: 16px; cursor: pointer; transition: transform 0.2s; display: flex; flex-direction: column;";

    card.onmouseover = () => card.style.transform = "translateY(-3px)";

    card.onmouseout = () => card.style.transform = "translateY(0)";

    card.onclick = () => openMeDetailModal(ex);

    

    let tierBadge = "";

    if (ex.tier === 1) tierBadge = `<span style="background: rgba(34,197,94,0.15); color: var(--primary); padding: 2px 6px; border-radius: 4px; font-size: 0.75rem; font-weight: bold; border: 1px solid var(--primary);">TIER 1</span>`;

    else if (ex.tier === 2) tierBadge = `<span style="background: rgba(245,158,11,0.15); color: #f59e0b; padding: 2px 6px; border-radius: 4px; font-size: 0.75rem; font-weight: bold; border: 1px solid #f59e0b;">TIER 2</span>`;

    else if (ex.tier === 3) tierBadge = `<span style="background: rgba(59,130,246,0.15); color: #3b82f6; padding: 2px 6px; border-radius: 4px; font-size: 0.75rem; font-weight: bold; border: 1px solid #3b82f6;">TIER 3</span>`;



    const titleText = ex.exercise_name ? (ex.exercise_name + (ex.edition ? ` ${ex.edition}` : '')) : ex.title;

    const monthLabel = formatMeMonth(ex);

    const dateSuffix = ex.date && ex.date !== monthLabel ? ` (${ex.date})` : '';

    const locationLabel = formatMeLocation(ex.location);

    const unitsHtml = formatMeUnitsHtml(ex);

    const participantsLabel = Array.isArray(ex.participant_nations) && ex.participant_nations.length > 0

      ? ex.participant_nations.join(', ')

      : (ex.countries || 'N/A');

    

    card.innerHTML = `

      <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; margin-bottom: 8px;">

        ${tierBadge}

        <span style="font-size: 0.75rem; font-weight: 600; color: var(--accent); background: rgba(59,130,246,0.12); padding: 2px 8px; border-radius: 4px; border: 1px solid rgba(59,130,246,0.3);">${escapeMeHtml(monthLabel)}</span>

      </div>

      <h3 style="margin: 0 0 6px 0; color: var(--accent); font-size: 1.1rem;">${escapeMeHtml(titleText)}</h3>

      <p style="margin: 0 0 10px 0; font-size: 0.85rem; color: var(--text-secondary);">${escapeMeHtml(ex.type || '')}</p>

      <div style="font-size: 0.8rem; color: var(--text-primary); margin-bottom: 5px; line-height: 1.4;"><strong>Month:</strong> ${escapeMeHtml(monthLabel + dateSuffix)}</div>

      <div style="font-size: 0.8rem; color: var(--text-primary); margin-bottom: 5px; line-height: 1.4;"><strong>Where Held:</strong> ${escapeMeHtml(locationLabel)}</div>

      <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 5px; line-height: 1.4; flex-grow: 1;"><strong>Units Participated:</strong> ${unitsHtml}</div>

      <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 4px;"><strong>Nations:</strong> ${escapeMeHtml(participantsLabel)}</div>

      <div style="font-size: 0.8rem; color: var(--text-muted);"><strong>Domain:</strong> ${escapeMeHtml(ex.exercise_domain?.join(', ') || 'N/A')}</div>

    `;

    grid.appendChild(card);

  });



  // Pagination UI

  if (totalPages > 1) {

    prevBtn.style.display = meCurrentPage > 1 ? "block" : "none";

    nextBtn.style.display = meCurrentPage < totalPages ? "block" : "none";

    pageInd.textContent = `Page ${meCurrentPage} of ${totalPages}`;

  } else {

    prevBtn.style.display = "none"; nextBtn.style.display = "none"; pageInd.textContent = "";

  }

}



function meChangePage(delta) {

  meCurrentPage += delta;

  renderMePage();

}



function openMeDetailModal(ex) {

  const content = document.getElementById("me-detail-content");

  const titleText = ex.exercise_name ? (ex.exercise_name + (ex.edition ? ` ${ex.edition}` : '')) : ex.title;

  const monthLabel = formatMeMonth(ex);

  const exactDates = ex.date

    ? ex.date

    : (ex.start_date || ex.end_date

        ? `${ex.start_date || 'Unknown'} - ${ex.end_date || 'Unknown'}${ex.duration ? ` (${ex.duration})` : ''}`

        : monthLabel);

  const locationLabel = formatMeLocation(ex.location);

  const participantsLabel = Array.isArray(ex.participant_nations) && ex.participant_nations.length > 0

    ? ex.participant_nations.join(', ')

    : (ex.countries || 'None listed');

  const unitEntries = getMeUnitsEntries(ex);

  const unitsListHtml = unitEntries.length > 0

    ? unitEntries.map(({ label, items }) => `<div style="font-size: 0.9rem; margin-top: 4px;"><strong>${escapeMeHtml(label)}:</strong> ${escapeMeHtml(items.join(', '))}</div>`).join('')

    : '<div style="font-size: 0.9rem; margin-top: 4px; color: var(--text-muted);">No unit details listed.</div>';

  

  let html = `

    <div style="margin-bottom: 20px;">

      <h2 style="color: var(--accent); margin: 0 0 5px 0;">${escapeMeHtml(titleText)}</h2>

      <div style="color: var(--text-secondary); font-size: 0.95rem;">${escapeMeHtml(ex.type || '')}${ex.status ? ` | ${escapeMeHtml(ex.status)}` : ''}</div>

    </div>

    

    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px;">

      <div style="background: rgba(0,0,0,0.1); padding: 12px; border-radius: 6px; border: 1px solid var(--border);">

        <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 4px;">MONTH CONDUCTED</div>

        <div style="color: var(--text-primary);"><strong>${escapeMeHtml(monthLabel)}</strong>${exactDates !== monthLabel ? `<div style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 2px;">${escapeMeHtml(exactDates)}</div>` : ''}</div>

      </div>

      <div style="background: rgba(0,0,0,0.1); padding: 12px; border-radius: 6px; border: 1px solid var(--border);">

        <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 4px;">WHERE HELD</div>

        <div style="color: var(--text-primary);">${escapeMeHtml(locationLabel)}</div>

      </div>

    </div>

    

    <div style="margin-bottom: 20px;">

      <h4 style="color: var(--primary); margin: 0 0 8px 0; border-bottom: 1px solid var(--border); padding-bottom: 4px;">Participating Nations &amp; Units</h4>

      <div style="font-size: 0.9rem;"><strong>Nations:</strong> ${escapeMeHtml(participantsLabel)}</div>

      ${ex.indian_service && ex.indian_service.length > 0 ? `<div style="font-size: 0.9rem; margin-top: 4px;"><strong>Indian Services:</strong> ${escapeMeHtml(ex.indian_service.join(', '))}</div>` : ''}

      ${ex.indian_units && ex.indian_units.length > 0 ? `<div style="font-size: 0.9rem; margin-top: 4px;"><strong>Indian Units:</strong> ${escapeMeHtml(ex.indian_units.join(', '))}</div>` : ''}

      ${ex.foreign_services && ex.foreign_services.length > 0 ? `<div style="font-size: 0.9rem; margin-top: 4px;"><strong>Foreign Services:</strong> ${escapeMeHtml(ex.foreign_services.join(', '))}</div>` : ''}

      ${ex.foreign_units && ex.foreign_units.length > 0 ? `<div style="font-size: 0.9rem; margin-top: 4px;"><strong>Foreign Units:</strong> ${escapeMeHtml(ex.foreign_units.join(', '))}</div>` : ''}

      ${unitsListHtml}

    </div>

    

    <div style="margin-bottom: 20px;">

      <h4 style="color: var(--primary); margin: 0 0 8px 0; border-bottom: 1px solid var(--border); padding-bottom: 4px;">Strategic Significance</h4>

      <p style="font-size: 0.95rem; line-height: 1.5; color: var(--text-primary); margin:0;">${parseWikiLinks(ex.strategic_significance || 'No analysis available.')}</p>

    </div>

    

    <div style="margin-bottom: 20px; background: rgba(34,197,94,0.05); border-left: 4px solid var(--primary); padding: 12px;">

      <h4 style="color: var(--primary); margin: 0 0 4px 0;">Exam Focus</h4>

      <p style="font-size: 0.9rem; margin:0; color: var(--text-primary);">${escapeMeHtml(ex.exam_importance || 'N/A')}</p>

    </div>

  `;

  

  content.innerHTML = html;

  document.getElementById("me-detail-modal").style.display = "flex";

}



function renderCaVisitsTable() {

  const wrapper = document.getElementById("ca-visits-table-wrapper");

  if (!wrapper) return;



  const meta   = window.CA_META   || {};

  const visits = window.CA_VISITS_DATA || [];



  // Update panel header with current exam cycle

  const cycle = getExamCycleBounds();

  const titleEl = document.getElementById("ca-visits-panel-title");

  if (titleEl) titleEl.textContent = `International Visits & Bilateral Deals — Exam Cycle: ${cycle.cycleLabel}`;



  if (visits.length === 0) {

    wrapper.innerHTML = `<p style="color: var(--text-secondary); padding: 20px;">No visit data loaded for this exam cycle. Update CA_VISITS_DATA in ca_data.js.</p>`;

    return;

  }



  const th = (txt) => `<th style="padding:12px; border:1px solid var(--border); text-align: left;">${txt}</th>`;

  const td = (txt) => `<td style="padding:10px; border:1px solid var(--border);">${txt}</td>`;

  const headerRow = `<tr style="background-color: rgba(34,197,94,0.15); color: var(--accent); font-weight: bold; border-bottom: 2px solid var(--border);">` +

    th("Visit &amp; Dignitary") + th("Period / Purpose") + th("Key Deals &amp; Agreements") + `</tr>`;



  const rows = visits.map(v =>

    `<tr style="border-bottom: 1px solid var(--border);">` +

    td(`<strong>${parseWikiLinks(v.visit)}</strong>`) +

    td(`<strong>${v.period}:</strong> ${parseWikiLinks(v.purpose)}`) +

    td(parseWikiLinks(v.deals)) +

    `</tr>`

  ).join("");



  wrapper.innerHTML = `<table style="width:max(100%, 600px); border-collapse:collapse; margin-top:12px; font-size:0.9rem; border: 1px solid var(--border);">${headerRow}${rows}</table>`;

}



function renderCaAwardsTable() {

  const wrapper = document.getElementById("ca-awards-table-wrapper");

  if (!wrapper) return;



  const awards = window.CA_AWARDS_DATA || [];



  if (awards.length === 0) {

    wrapper.innerHTML = `<p style="color: var(--text-secondary); padding: 20px;">No awards data loaded. Update CA_AWARDS_DATA in ca_data.js.</p>`;

    return;

  }



  const th = (txt) => `<th style="padding:12px; border:1px solid var(--border); text-align: left; white-space: nowrap;">${txt}</th>`;

  const td = (txt) => `<td style="padding:10px; border:1px solid var(--border);">${txt}</td>`;

  const headerRow = `<tr style="background-color: rgba(34,197,94,0.15); color: var(--accent); font-weight: bold; border-bottom: 2px solid var(--border);">` +

    th("Award Name") + th("Category of Work") + th("Work Name") + th("Recipient") + th("Recipient's Country") + th("Giving Country") + `</tr>`;



  const rows = awards.map(a =>

    `<tr style="border-bottom: 1px solid var(--border);">` +

    td(`<strong>${parseWikiLinks(a.awardName || "")}</strong>`) +

    td(parseWikiLinks(a.categoryOfWork || "")) +

    td(parseWikiLinks(a.workName || "")) +

    td(`<strong>${parseWikiLinks(a.recipient || "")}</strong>`) +

    td(parseWikiLinks(a.recipientCountry || "")) +

    td(parseWikiLinks(a.givingCountry || "")) +

    `</tr>`

  ).join("");



  wrapper.innerHTML = `<table style="width:max(100%, 600px); border-collapse:collapse; margin-top:12px; font-size:0.9rem; border: 1px solid var(--border);">${headerRow}${rows}</table>`;

}



// Data-driven renderer — reads from window.CA_FTA_DATA in ca_data.js

function renderCaFtaTable() {

  const wrapper = document.getElementById("ca-fta-table-wrapper");

  if (!wrapper) return;



  const meta = window.CA_META   || {};

  const ftas = window.CA_FTA_DATA || [];



  const cycle2 = getExamCycleBounds();

  const titleEl2 = document.getElementById("ca-fta-panel-title");

  if (titleEl2) titleEl2.textContent = `Trade Deals & FTAs — Exam Cycle: ${cycle2.cycleLabel} (Last Refreshed: ${meta.lastRefreshed || ""})`;



  if (ftas.length === 0) {

    wrapper.innerHTML = `<p style="color: var(--text-secondary); padding: 20px;">No FTA data loaded. Update CA_FTA_DATA in ca_data.js.</p>`;

    return;

  }



  const statusColor = (s) => {

    const sl = s.toLowerCase();

    if (sl.includes("in force") || sl.includes("ratified") || sl.includes("concluded")) return "color:#22c55e; font-weight:bold;";

    if (sl.includes("suspended")) return "color:#ef4444; font-weight:bold;";

    return "color:#f59e0b; font-weight:bold;";

  };



  const th = (txt, w) => `<th style="padding:12px; border:1px solid var(--border); text-align: left; width:${w};">${txt}</th>`;

  const headerRow = `<tr style="background-color: rgba(34,197,94,0.15); color: var(--accent); font-weight: bold; border-bottom: 2px solid var(--border);">` +

    th("Deal / Agreement", "30%") + th("Status", "18%") + th("Key Scope", "30%") + th("Strategic Significance", "22%") + `</tr>`;



  const rows = ftas.map(f =>

    `<tr style="border-bottom: 1px solid var(--border);">` +

    `<td style="padding:10px; border:1px solid var(--border);"><strong>${parseWikiLinks(f.deal)}</strong></td>` +

    `<td style="padding:10px; border:1px solid var(--border);"><span style="${statusColor(f.status)}">${parseWikiLinks(f.status)}</span></td>` +

    `<td style="padding:10px; border:1px solid var(--border);">${parseWikiLinks(f.scope)}</td>` +

    `<td style="padding:10px; border:1px solid var(--border); font-style:italic; color: var(--text-secondary);">${parseWikiLinks(f.significance)}</td>` +

    `</tr>`

  ).join("");



  wrapper.innerHTML = `<table style="width:max(100%, 600px); border-collapse:collapse; margin-top:12px; font-size:0.88rem; border: 1px solid var(--border);">${headerRow}${rows}</table>`;

}



// Data-driven renderer — reads from window.CA_DATES_DATA in ca_data.js

function renderCaDatesTable() {

  const wrapper = document.getElementById("ca-dates-table-wrapper");

  if (!wrapper) return;



  const meta  = window.CA_META || {};

  const dates = window.CA_DATES_DATA || [];



  const titleEl = document.getElementById("ca-dates-panel-title");

  if (titleEl) titleEl.textContent = `Important Dates & Themes — ${meta.examCycle || "2026"}`;



  if (dates.length === 0) {

    wrapper.innerHTML = `<p style="color: var(--text-secondary); padding: 20px;">No dates data loaded. Update CA_DATES_DATA in ca_data.js.</p>`;

    return;

  }



  const year = new Date().getFullYear();

  const th = (txt, w) => `<th style="padding:12px; border:1px solid var(--border); text-align: left; width:${w};">${txt}</th>`;

  const headerRow = `<tr style="background-color: rgba(34,197,94,0.15); color: var(--accent); font-weight: bold; border-bottom: 2px solid var(--border);">` +

    th("Date", "10%") + th("Day / Event", "25%") + th(`${year} Theme`, "25%") + th("Significance & Deep Analysis", "40%") + `</tr>`;



  const rows = dates.map((d, index) => {

    const themeCell = d.theme

      ? `<strong>${parseWikiLinks(d.theme)}</strong>`

      : `<span style="color: var(--text-muted); font-style: italic;">No official theme declared for ${year}</span>`;

      

    const significanceCell = `

      <div>

        <div style="font-size: 0.88rem; color: var(--text-secondary); margin-bottom: 8px;">

          ${parseWikiLinks(d.significance)}

        </div>

        <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center;">

          <button onclick="window.streamDetailedDateAnalysis('${d.name.replace(/'/g, "\\'")}', '${d.date.replace(/'/g, "\\'")}', 'ca-date-deep-${index}')" class="btn-primary" style="padding: 4px 10px; font-size: 0.72rem; border-radius: 4px; display: inline-flex; align-items: center; gap: 4px; background: rgba(168, 85, 247, 0.15); border: 1px solid rgba(168, 85, 247, 0.3); color: #c084fc; cursor: pointer;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg> Generate Cadet Deep Dive (10-15 Paragraphs)
          </button>

        </div>

        <div id="ca-date-deep-${index}" style="display: none; margin-top: 10px; padding: 12px; background: rgba(0,0,0,0.2); border: 1px solid rgba(255,255,255,0.06); border-radius: 6px; font-size: 0.85rem; line-height: 1.6; color: var(--text-secondary);">

          <!-- Dynamic stream -->

        </div>

      </div>

    `;



    return `<tr style="border-bottom: 1px solid var(--border);">` +

      `<td style="padding:10px; border:1px solid var(--border);">${d.date}</td>` +

      `<td style="padding:10px; border:1px solid var(--border);"><strong>${parseWikiLinks(d.name)}</strong></td>` +

      `<td style="padding:10px; border:1px solid var(--border);">${themeCell}</td>` +

      `<td style="padding:10px; border:1px solid var(--border);">${significanceCell}</td>` +

      `</tr>`;

  }).join("");



  wrapper.innerHTML = `<table style="width:max(100%, 600px); border-collapse:collapse; margin-top:12px; font-size:0.9rem; border: 1px solid var(--border);">${headerRow}${rows}</table>`;

}



async function streamDetailedDateAnalysis(dateName, dateValue, containerId) {

  const container = document.getElementById(containerId);

  if (!container) return;

  

  container.style.display = 'block';

  container.innerHTML = `

    <div style="display: flex; align-items: center; gap: 8px; color: var(--accent); font-family: var(--font-mono); font-size: 0.75rem;">

      <div class="cbt-spinner" style="border-color: var(--accent); border-top-color: transparent; width: 14px; height: 14px; border-width: 2px;"></div>

      DRONACHARYA IS CONSTRUCTING DEEP DIVE BRIEFING (10-15 PARAGRAPHS)...

    </div>

  `;



  const prompt = `You are Dronacharya, the legendary military guru and expert tutor for Indian Defence Examinations (NDA, CDS, AFCAT, CAPF, UPSC).

Provide a highly comprehensive, deep-dive explanation of the significance of the important date: "${dateName}" (observed on ${dateValue}).



Detailed Notes on this date must not be short summaries. You MUST structure your explanation into 12 detailed sections, writing at least 10 to 15 well-written explanatory paragraphs in total:

1. ORIGIN: Where and how this day originated.

2. HISTORICAL BACKGROUND: The history behind it.

3. PURPOSE: Why it was established.

4. KEY EVENTS: Major milestones associated with it.

5. INTERNATIONAL SIGNIFICANCE: Global impact.

6. NATIONAL SIGNIFICANCE: Relevance to India.

7. MILITARY SIGNIFICANCE: Strategic/operational military importance (if applicable, else general defence significance).

8. ECONOMIC IMPACT: Trade, finance, budget impact of related policies.

9. SOCIAL IMPACT: Societal changes or awareness.

10. CURRENT RELEVANCE: Modern significance.

11. INTERESTING FACTS: 3-5 unique, lesser-known facts.

12. EXAM RELEVANCE: How it is tested in NDA/CDS/AFCAT/UPSC.



Ensure you wrap important terms, sub-topics, agencies, or events in double square brackets, e.g. [[Ramsar Convention]] or [[Mahatma Gandhi]] or [[Operation Shakti]], so they act as interactive smart context links.

Do not use any emojis in your response. Keep the tone professional, scholarly, and authoritative.`;



  try {

    const response = await fetch('/api/gemini', {

      method: 'POST',

      headers: { 'Content-Type': 'application/json' },

      body: JSON.stringify({

        model: 'gemini-1.5-flash',

        stream: true,

        contents: [{ parts: [{ text: prompt }] }]

      })

    });



    if (!response.ok || !response.body) {

      throw new Error("Failed to connect to Dronacharya Intelligence Server.");

    }



    container.innerHTML = `

      <div style="border-bottom: 1px dashed rgba(255,255,255,0.1); padding-bottom: 6px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center;">

        <span style="font-weight: bold; color: var(--accent); font-family: var(--font-mono); font-size: 0.75rem;">CADET BRIEFING: ${dateName}</span>

        <button onclick="this.parentElement.parentElement.style.display='none'" style="background: transparent; border: none; color: var(--text-muted); cursor: pointer; font-size: 0.8rem;">[Hide]</button>

      </div>

      <div class="stream-text-area" style="max-height: 400px; overflow-y: auto; padding-right: 8px;"></div>

    `;

    const streamTextArea = container.querySelector('.stream-text-area');

    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const data = await response.json();
      if (data.candidates && data.candidates[0].content && data.candidates[0].content.parts[0]) {
        let finalText = data.candidates[0].content.parts[0].text;
        let formatted = finalText
          .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
          .replace(/\*(.*?)\*/g, '<em>$1</em>')
          .replace(/\n\n/g, '<br/><br/>')
          .replace(/\n/g, '<br/>');
        streamTextArea.innerHTML = parseWikiLinks(formatted);
      } else {
        streamTextArea.innerHTML = '<span style="color: var(--danger);">No response generated.</span>';
      }
    } else {
      // Fallback in case of actual streaming
      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = "";
      let finalText = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        buffer += chunk;
        const lines = buffer.split('\n');
        buffer = lines.pop();
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const dataStr = line.replace('data: ', '').trim();
              if (dataStr && dataStr !== '[DONE]') {
                const parsed = JSON.parse(dataStr);
                if (parsed.candidates && parsed.candidates[0].content && parsed.candidates[0].content.parts[0]) {
                  finalText += parsed.candidates[0].content.parts[0].text;
                  let formatted = finalText
                    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                    .replace(/\*(.*?)\*/g, '<em>$1</em>')
                    .replace(/\n\n/g, '<br/><br/>')
                    .replace(/\n/g, '<br/>');
                  streamTextArea.innerHTML = parseWikiLinks(formatted);
                }
              }
            } catch(e) {}
          }
        }
      }
    }



    if (window.MathJax && typeof window.MathJax.typeset === 'function') {

      window.MathJax.typeset();

    }

  } catch (err) {

    container.innerHTML = `<span style="color: var(--danger); font-size: 0.8rem;">Guru uplink failed: ${err.message}</span>`;

  }

}

window.streamDetailedDateAnalysis = streamDetailedDateAnalysis;
window.renderCaVisitsTable = renderCaVisitsTable;
window.renderCaFtaTable = renderCaFtaTable;
window.renderCaDatesTable = renderCaDatesTable;





// ==========================================

// 14. MOTIVATION OF THE DAY (ARMED FORCES BRAVERY STORIES)

// ==========================================

// BRAVERY_STORIES is now loaded from js/motivation_data.js via window.BRAVERY_STORIES





let currentMotivationIndex = 0;
let currentMotivationFilter = 'all';

function getMotivationStoryCategory(storyObj) {
  if (!storyObj) return 'gallantry';
  if (storyObj.category) return storyObj.category;
  const text = `${storyObj.hero || ''} ${storyObj.unit || ''}`;
  if (/unknown gunmen|unknown intelligence|ravindra kaushik|black tiger|kaoboys/i.test(text)) {
    return 'unknown_gunmen';
  }
  if (/unknown.*soldier|unknown.*sepoy|amar jawan|eternal patrol|unidentified braves/i.test(text)) {
    return 'unknown_soldiers';
  }
  return 'gallantry';
}

function getFilteredMotivationIndices(filter = currentMotivationFilter) {
  const stories = window.BRAVERY_STORIES || [];
  if (!stories.length) return [];
  if (!filter || filter === 'all') {
    return stories.map((_, idx) => idx);
  }
  const matched = [];
  stories.forEach((story, idx) => {
    if (getMotivationStoryCategory(story) === filter) {
      matched.push(idx);
    }
  });
  return matched.length ? matched : stories.map((_, idx) => idx);
}

function updateMotivationFilterUI() {
  const filterContainer = document.getElementById('motivation-filters');
  if (filterContainer) {
    filterContainer.querySelectorAll('[data-filter]').forEach(btn => {
      const isActive = btn.getAttribute('data-filter') === currentMotivationFilter;
      btn.style.background = isActive ? 'var(--accent)' : 'rgba(255,255,255,0.06)';
      btn.style.color = isActive ? '#05140a' : 'var(--text-secondary)';
      btn.style.borderColor = isActive ? 'var(--accent)' : 'rgba(255,255,255,0.14)';
      btn.style.fontWeight = isActive ? '700' : '500';
    });
  }
  const counterEl = document.getElementById('motivation-counter');
  if (counterEl) {
    const indices = getFilteredMotivationIndices(currentMotivationFilter);
    const pos = indices.indexOf(currentMotivationIndex);
    counterEl.innerText = indices.length ? `${pos >= 0 ? pos + 1 : 1} / ${indices.length}` : '0 / 0';
  }
}

function setMotivationFilter(filter) {
  currentMotivationFilter = filter || 'all';
  const indices = getFilteredMotivationIndices(currentMotivationFilter);
  if (indices.length && !indices.includes(currentMotivationIndex)) {
    currentMotivationIndex = indices[0];
  }
  renderMotivationStory();
}

let lastMotivationDateString = "";

let isMotivationRefreshRegistered = false;



function initMotivationOfTheDay() {

  const dateSpan = document.getElementById("motivation-date");

  if (!dateSpan) return;

  

  const today = new Date();

  const dateString = today.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  dateSpan.innerText = dateString;

  lastMotivationDateString = today.toDateString();

  

  const CELEBRATED_DAYS = {
    "0-2":  { name: "Pathankot Airbase Attack Remembrance", keyword: "Pathankot" },
    "0-10": { name: "Rajputana Rifles Raising Day", keyword: "Rajputana Rifles" },
    "0-15": { name: "Army Day", keyword: "Army" },
    "0-26": { name: "Republic Day", keyword: "Param Vir Chakra" },
    "1-14": { name: "Pulwama Attack Remembrance", keyword: "Pulwama" },
    "1-25": { name: "National War Memorial Day", keyword: "Amar Jawan Jyoti" },
    "1-26": { name: "Operation Bandar (Balakot Airstrike) Anniversary", keyword: "Balakot" },
    "2-10": { name: "CISF Raising Day", keyword: "CISF" },
    "4-7":  { name: "Operation Sindoor Anniversary", keyword: "Sindoor" },
    "5-16": { name: "Assam Regiment Raising Day", keyword: "Assam Regiment" },
    "6-1":  { name: "LCA Tejas Induction Anniversary", keyword: "Tejas" },
    "6-26": { name: "Kargil Vijay Diwas", keyword: "Kargil" },
    "7-1":  { name: "Pahalgam Attack Remembrance", keyword: "Pahalgam" },
    "7-15": { name: "Independence Day", keyword: "Param Vir Chakra" },
    "8-2":  { name: "INS Vikrant Commissioning Anniversary", keyword: "Vikrant" },
    "8-18": { name: "Uri Attack Remembrance", keyword: "Uri" },
    "8-21": { name: "R&AW Foundation Day", keyword: "Intelligence" }, // Includes intelligence/unknown gunmen
    "8-29": { name: "Surgical Strike Day (Parakram Parv)", keyword: "Surgical Strike" },
    "9-8":  { name: "Air Force Day", keyword: "Air Force" },
    "9-16": { name: "NSG Raising Day", keyword: "NSG" },
    "9-24": { name: "ITBP Raising Day", keyword: "ITBP" },
    "9-27": { name: "Infantry Day", keyword: "Infantry" },
    "10-11": { name: "Remembrance Day (Unknown Soldiers)", keyword: "Unknown Indian Sepoys" },
    "10-26": { name: "26/11 Mumbai Attacks Remembrance", keyword: "Mumbai" },
    "11-1": { name: "BSF Raising Day", keyword: "BSF" },
    "11-4": { name: "Navy Day", keyword: "Navy" },
    "11-16": { name: "Vijay Diwas", keyword: "1971" },
    "11-23": { name: "Intelligence Bureau (IB) Foundation Day", keyword: "Intel" }
  };

  const todayKey = today.getMonth() + "-" + today.getDate();
  const celebration = CELEBRATED_DAYS[todayKey];
  
  const bannerEl = document.getElementById("armed-forces-day-banner");
  const bannerTextEl = document.getElementById("armed-forces-day-text");
  
  let matchIndex = -1;
  if (celebration) {
    if (bannerEl && bannerTextEl) {
      bannerTextEl.innerText = `Happy ${celebration.name}! Honoring our Armed Forces.`;
      bannerEl.style.display = "block";
    }
    
    if (window.BRAVERY_STORIES) {
      matchIndex = window.BRAVERY_STORIES.findIndex(story => 
        (story.unit && story.unit.includes(celebration.keyword)) || 
        (story.year && story.year.includes(celebration.keyword)) ||
        (story.story && story.story.includes(celebration.keyword)) ||
        (story.award && story.award.includes(celebration.keyword))
      );
    }
  } else {
    if (bannerEl) bannerEl.style.display = "none";
  }

  const todayStr = today.getFullYear() + "-" + (today.getMonth() + 1) + "-" + today.getDate();
  let dailyDate = null;
  let dailyIndex = null;
  try {
    dailyDate = localStorage.getItem('tac_daily_motivation_date');
    dailyIndex = localStorage.getItem('tac_daily_motivation_index');
  } catch (e) {}

  if (dailyDate === todayStr && dailyIndex !== null) {
      currentMotivationIndex = parseInt(dailyIndex, 10);
  } else {
      if (matchIndex !== -1) {
        currentMotivationIndex = matchIndex;
      } else {
        // Get seen stories from localStorage
        let seenStories = [];
        try {
          seenStories = JSON.parse(localStorage.getItem('tac_seen_stories') || '[]');
        } catch (e) {}
        
        let totalStories = window.BRAVERY_STORIES ? window.BRAVERY_STORIES.length : 1;
        if (seenStories.length >= totalStories) {
          seenStories = []; // Reset if all seen
        }
        
        // Pick next unseen story (starting with dayOfYear to keep daily consistency if possible)
        const start = new Date(today.getFullYear(), 0, 0);
        const diff = today - start;
        const oneDay = 1000 * 60 * 60 * 24;
        const dayOfYear = Math.floor(diff / oneDay);
        
        let nextIndex = dayOfYear % totalStories;
        while(seenStories.includes(nextIndex) && seenStories.length < totalStories) {
            nextIndex = (nextIndex + 1) % totalStories;
        }
        currentMotivationIndex = nextIndex;
      }
      try {
        localStorage.setItem('tac_daily_motivation_date', todayStr);
        localStorage.setItem('tac_daily_motivation_index', currentMotivationIndex.toString());
      } catch (e) {}
  }
  
  // Track as seen
  try {
    let seenStories = JSON.parse(localStorage.getItem('tac_seen_stories') || '[]');
    if (!seenStories.includes(currentMotivationIndex)) {
      seenStories.push(currentMotivationIndex);
      localStorage.setItem('tac_seen_stories', JSON.stringify(seenStories));
    }
  } catch (e) {}

  renderMotivationStory();



  // Register dynamic daily refresh check if not already done

  if (!isMotivationRefreshRegistered) {

    isMotivationRefreshRegistered = true;

    

    // Check periodically if the calendar day has changed

    setInterval(() => {

      const currentTodayString = new Date().toDateString();

      if (currentTodayString !== lastMotivationDateString) {

        initMotivationOfTheDay();

      }

    }, 60000);



    // Also check when tab becomes visible

    document.addEventListener("visibilitychange", () => {

      if (document.visibilityState === "visible") {

        const currentTodayString = new Date().toDateString();

        if (currentTodayString !== lastMotivationDateString) {

          initMotivationOfTheDay();

        }

      }

    });

  }

}



function renderMotivationStory() {

  const heroEl = document.getElementById("motivation-hero");

  const awardEl = document.getElementById("motivation-award");

  const unitEl = document.getElementById("motivation-unit");

  const yearEl = document.getElementById("motivation-year");

  const storyEl = document.getElementById("motivation-story");

  

  if (!heroEl || !awardEl || !unitEl || !yearEl || !storyEl) return;

  

  const storyObj = window.BRAVERY_STORIES ? window.BRAVERY_STORIES[currentMotivationIndex] : null;

  if (!storyObj) return;

  heroEl.innerText = storyObj.hero;

  awardEl.innerText = storyObj.award;

  unitEl.innerText = storyObj.unit;

  yearEl.innerText = storyObj.year;

  storyEl.innerText = `"${storyObj.story}"`;
  updateMotivationFilterUI();

    

  // Fetch and render OLQs exhibited by the hero

  if (typeof fetchMotivationOLQs === 'function') {

    fetchMotivationOLQs(storyObj);

  }

}



async function fetchMotivationOLQs(storyObj) {

  const container = document.getElementById("olq-container");

  if (!container) return;

  

  container.style.display = "block";

  

  const cacheKey = "olqs_" + storyObj.hero.replace(/[^a-zA-Z0-9]/g, "_");

  const cached = localStorage.getItem(cacheKey);

  if (cached) {

    container.innerHTML = cached;

    return;

  }



  container.innerHTML = "<div class='cbt-spinner' style='width: 14px; height: 14px; display: inline-block; vertical-align: middle; border-color: var(--accent); border-top-color: transparent; margin-right: 6px;'></div> <i style='vertical-align: middle;'>Dronacharya AI is analyzing Officer Like Qualities (OLQs) exhibited...</i>";

  

  const prompt = `Analyze this military bravery story and list the Officer Like Qualities (OLQs) exhibited by the hero. 

Story: ${storyObj.story}



STRICT FORMATTING RULES:

1. Return ONLY raw HTML. No markdown code blocks like \`\`\`html.

2. Format your response strictly as a list of OLQs.

3. Use this structure: <div style="margin-bottom: 4px;"><strong style="color: var(--accent);">[OLQ Name]:</strong> [1-sentence brief justification]</div>

4. Identify 3 to 5 key OLQs (e.g., Courage, Effective Intelligence, Determination, Sense of Responsibility, Speed of Decision).`;



  try {

    const payload = {

      model: 'gemini-2.5-flash',

      contents: [{ parts: [{ text: prompt }] }]

    };

    const response = await fetch('/api/gemini', {

      method: 'POST',

      headers: { 'Content-Type': 'application/json' },

      body: JSON.stringify(payload)

    });

    if (!response.ok) throw new Error("API Error");

    const data = await response.json();

    let html = (data.candidates?.[0]?.content?.parts?.[0]?.text || data.text || "").replace(/\`\`\`html/g, "").replace(/\`\`\`/g, "").trim();

    

    const finalHtml = `<h4 style="color: var(--text-primary); margin-top: 0; margin-bottom: 8px; font-family: var(--font-logo); font-size: 0.95rem;">OLQs Exhibited:</h4>${html}`;

    

    localStorage.setItem(cacheKey, finalHtml);

    container.innerHTML = finalHtml;

  } catch (e) {

    console.error("OLQ fetch error:", e);

    container.innerHTML = "<span style='color: var(--warning);'>Failed to analyze OLQs at this time.</span>";

  }

}



function showNextMotivation() {
  const indices = getFilteredMotivationIndices(currentMotivationFilter);
  if (!indices.length) return;
  if (currentMotivationFilter !== 'all') {
    const pos = indices.indexOf(currentMotivationIndex);
    currentMotivationIndex = indices[(pos + 1) % indices.length];
    renderMotivationStory();
    return;
  }
  let seenStories = [];
  try {
    seenStories = JSON.parse(localStorage.getItem('tac_seen_stories') || '[]');
  } catch (e) {}
  
  let totalStories = window.BRAVERY_STORIES ? window.BRAVERY_STORIES.length : 1;
  if (seenStories.length >= totalStories) {
    seenStories = [];
  }

  let nextIndex = (currentMotivationIndex + 1) % totalStories;
  while(seenStories.includes(nextIndex) && seenStories.length < totalStories) {
      nextIndex = (nextIndex + 1) % totalStories;
  }
  currentMotivationIndex = nextIndex;

  seenStories.push(currentMotivationIndex);
  try {
    localStorage.setItem('tac_seen_stories', JSON.stringify(seenStories));
  } catch(e) {}

  renderMotivationStory();
}



function showPrevMotivation() {
  const indices = getFilteredMotivationIndices(currentMotivationFilter);
  if (!indices.length) return;
  const pos = indices.indexOf(currentMotivationIndex);
  const prevPos = pos > 0 ? pos - 1 : indices.length - 1;
  currentMotivationIndex = indices[prevPos];
  renderMotivationStory();
}

window.initMotivationOfTheDay = initMotivationOfTheDay;

window.showNextMotivation = showNextMotivation;

window.showPrevMotivation = showPrevMotivation;

window.setMotivationFilter = setMotivationFilter;



async function generateDetailedNotesOnDemand(subjectId, chapterId, topicId) {

  const subject = NOTES_DATABASE[subjectId];

  const chapter = subject.chapters.find(c => c.id === chapterId);

  const topic = chapter.topics.find(t => t.id === topicId);

  if (!topic) return;



  const cacheKey = `tac_ai_notes_v2_${topicId}`;

  

  let modal = document.getElementById('ai-detailed-notes-modal');

  if (!modal) {

    modal = document.createElement('div');

    modal.id = 'ai-detailed-notes-modal';

    modal.className = 'cbt-overlay';

    modal.style.display = 'flex';

    modal.style.flexDirection = 'column';

    modal.style.zIndex = '1000';

    modal.style.backgroundColor = 'var(--bg-primary)';

    document.body.appendChild(modal);

  } else {

    modal.style.display = 'flex';

  }



  modal.innerHTML = `

    <div class="cbt-header">

      <div class="cbt-exam-title"> AIDetailed Notes: ${topic.title}</div>

      <div style="display: flex; gap: 8px;">

        <button id="btn-copy-notes" class="btn-secondary" style="padding: 4px 12px; display: none;"> Copy</button>

        <button id="btn-download-notes" class="btn-primary" style="padding: 4px 12px; display: none;">Save PDF</button>

        <button class="btn-secondary" onclick="document.getElementById('ai-detailed-notes-modal').style.display='none'">Close</button>

      </div>

    </div>

    <div style="padding: 32px; max-width: 900px; margin: 0 auto; width: 100%; overflow-y: auto; height: 100%;">

      <div class="panel" id="ai-notes-content-panel" style="margin-bottom: 50px;">

        <h3 style="color: var(--accent); margin-bottom: 16px;">Generating comprehensive explanation...</h3>

        <p style="color: var(--text-secondary);">Please wait while AI constructs the detailed notes from start to end.</p>

        <div style="margin-top:20px; font-size:2rem;"></div>

      </div>

    </div>

  `;



  const contentArea = modal.querySelector('#ai-notes-content-panel');

  const btnCopy = modal.querySelector('#btn-copy-notes');

  const btnDownload = modal.querySelector('#btn-download-notes');



  // Check cache first

  const cachedData = localStorage.getItem(cacheKey);

  if (cachedData) {

    console.log("Loading AI notes from cache for", topicId);

    renderAiNotes(cachedData, contentArea, btnCopy, btnDownload, topic.title);

    return;

  }



  // Check Supabase first

  if (window.supabaseClient) {

    try {

      const { data, error } = await window.supabaseClient

        .from('notes')

        .select('notes_content')

        .eq('id', 'detailed-' + topicId)

        .single();

        

      if (!error && data && data.notes_content) {

        console.log("Loading AI notes from Supabase for", topicId);

        localStorage.setItem(cacheKey, data.notes_content);

        renderAiNotes(data.notes_content, contentArea, btnCopy, btnDownload, topic.title);

        return;

      }

    } catch (err) {

      console.warn("Failed to fetch detailed notes from Supabase", err);

    }

  }



  let syllabusText = "";

  if (window.OFFICIAL_SYLLABUS_DATA && window.OFFICIAL_SYLLABUS_DATA[topicId]) {

    syllabusText = `\n\nEnsure you exhaustively cover the following official UPSC/AFCAT syllabus requirements: ${window.OFFICIAL_SYLLABUS_DATA[topicId]}`;

  }



  let pyqText = "";

  if (window.PYQ_TRENDS_DATA && window.PYQ_TRENDS_DATA[topicId]) {

    pyqText = `\n\nActual Questions, numerical patterns, and conceptual trends from the last 7 years (2020-2026) of UPSC CDS, NDA, and AFCAT exams for this topic: ${window.PYQ_TRENDS_DATA[topicId]}`;

  }



  let topicNotesStr = topic.notes || 'No short notes provided, please generate from scratch.';

  if (typeof topicNotesStr === 'string' && topicNotesStr.trim().startsWith('Detailed notes expanded in')) {

    const _lectureExpandedNotes = lookupExpandedNotes(topicId);
    if (_lectureExpandedNotes) {

      topicNotesStr = _lectureExpandedNotes;

    }

  }

  if (typeof topicNotesStr === 'string') {

    topicNotesStr = topicNotesStr.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').substring(0, 3000);

  }



  let prompt = `You are Dronacharya, the legendary military guru and Academic Intelligence Engine of an AI-powered NDA, CDS, AFCAT, CAPF, and UPSC Examination Preparation Platform.

Your task is to provide an EXHAUSTIVE, deep-dive, UPSC-level explanation of the topic "${topic.title}" from the chapter "${chapter.title}" in ${subject.title}. 

IMPORTANT: Your entire explanation MUST be exclusively in English. Do not write in Hindi or any other language.



Detailed Notes must not be short summaries. Ensure proper extraction from the provided notes, syllabus, and PYQs to add actual actionable data. Extract all specific factual data, formulas, dates, numerical values, and exceptions. Provide highly actionable study material packed with tables of important facts rather than just narrative text. (minimum 1000 words, target 1500-2500 words). You MUST include diagrams, pictures, and high-yield concepts!



Here are the existing short notes for this topic:

${topicNotesStr}

${syllabusText}

${pyqText}



MANDATORY INTRODUCTORY STRUCTURE:

You must start your entire response with this exact HTML structure, filling in the dynamic parts:

<h1 style="color: var(--primary); text-align: center; margin-bottom: 16px;">The ${topic.title}: [Create a grand, poetic subtitle relevant to the topic] (NDA/CDS/UPSC)</h1>

<p style="font-style: italic; text-align: center; margin-bottom: 32px; color: var(--text-secondary);">

"Salutations, my dear aspirants! I am Dronacharya, your Academic Intelligence Engine. Today, we embark on a profound journey into [Topic Focus]. [Add 2-3 sentences of inspiring, military-themed context about why mastering this is essential for an officer]."

</p>



MANDATORY SECTION STRUCTURE: Organize the rest of the output strictly into these 21 numbered sections:

1. INTRODUCTION: What it is, why it exists, basic principles, and exam relevance overview.

2. HISTORICAL BACKGROUND: Complete historical context, origins, evolution, and major milestones.

3. CORE CONCEPTS: Breakdown of the topic into individual core concepts with clear definitions, examples, and significance.

4. TECHNICAL EXPLANATION: Detailed mechanisms, equations, scientific or structural parameters, and technical descriptions.

5. IMPORTANT FACTS: Summary of key facts, comparative tables, data, and statistics.

6. EXAM PERSPECTIVE: Focus areas for NDA/CDS/AFCAT/CAPF/UPSC, potential question patterns, high-yield areas.

7. MILITARY RELEVANCE: Strategic, operational, and tactical relevance to the Indian Armed Forces (weapons, combat record, operators, comparisons, if applicable).

8. CURRENT AFFAIRS RELEVANCE: Recent developments, news occurrences, policy decisions, or modern debates.

9. ADVANTAGES: Detailed benefits, strengths, or pros of the concept/system.

10. CHALLENGES: Weaknesses, issues, obstacles, criticisms, or constraints.

11. FUTURE DEVELOPMENTS: Emerging trends, next-generation upgrades, future outlook.

12. IMPORTANT PERSONALITIES: Names of key figures, scientists, military commanders, leaders, or philosophers associated with this topic.

13. IMPORTANT ORGANISATIONS: Key agencies, ministries, research bodies, or international organizations.

14. PREVIOUS YEAR QUESTION REFERENCES: Actual or representative question references from past NDA/CDS/AFCAT/UPSC papers.

15. KEY TAKEAWAYS: Structured list of the 20 most critical facts and summary points.

16. HIGH-YIELD CONCEPTS: The most heavily tested, repeatedly asked, "must-know" concepts for scoring high.

17. AI GENERATED REVISION NOTES: 1-Page revision sheet, 5-minute revision version, and last-minute exam notes.

18. FLASHCARDS: At least 5 high-yield question-answer pairs for self-testing.

19. MEMORY TRICKS: Mnemonic devices, memory aids, and common exam traps to avoid.

20. FREQUENTLY ASKED QUESTIONS: At least 5 detailed Q&As addressing common student doubts.

21. DIAGRAMS & VISUALS: Provide a visual description or Mermaid diagram (wrapped in \`\`\`mermaid blocks) to visually explain the concept. CRITICAL RULE FOR MERMAID: You MUST use safe alphanumeric node IDs and enclose all node text in double quotes to prevent syntax errors (e.g., A["Properties of Matter"] --> B["Musical Timbre"]). NEVER use unescaped parentheses, brackets, or special characters in node text. ALWAYS use valid arrows like --> for graphs, NEVER use ->. Also include an AI image visualization by adding an HTML image tag: <img src="https://image.pollinations.ai/prompt/Highly%20detailed%20infographic%20diagram%20about%20[topic_name]%20for%20Indian%20Defence%20Exams?width=800&height=400&nologo=true" style="width:100%; border-radius: 8px; margin: 16px 0;"> (Replace [topic_name] with URL-encoded topic).



MANDATORY KNOWLEDGE EXPANSION LAYER:

At the very beginning or end of your note, include these structured sections:

- CONCEPT TREE:

  * Prerequisites: [List of 2-3 basic concepts needed beforehand, formatted as links like [[Concept Name]]].

  * Advanced Topics: [List of 2-3 next-level concepts to study next, formatted as links like [[Concept Name]]].

- EXAM MAPPING:

  * NDA: [Very High / High / Medium / Low]

  * CDS: [Very High / High / Medium / Low]

  * AFCAT: [Very High / High / Medium / Low]

  * UPSC: [Very High / High / Medium / Low]



SOURCE INTEGRITY: Prioritize authentic, official, primary information (PIB, Ministry of Defence, Supreme Court, Gazette of India, RBI, NITI Aayog, DRDO, ISRO, United Nations, World Bank, etc.) over secondary coaching summaries.



MILITARY & DEFENCE SPECIFICATION:

If this is a defence or military-related topic (e.g. Rafale, Agni, Submarines), you MUST detail:

- Technical specs, historical combat record, weaknesses, global operators, and comparative systems.

- Automatically link critical related subnodes in double square brackets, e.g. [[Meteor Missile]], [[MICA]], [[AESA Radar]], [[Indian Air Force]], [[Dassault Aviation]], [[BVR Combat]].



INTERACTIVE WIKI LINKING:

Throughout the entire response, wrap any important terms, sub-topics, historical dates, organizations, treaties, laws, equations, or doctrines in double square brackets, e.g. [[Constituent Assembly]] or [[Article 19]], so they function as recursive clickable knowledge graph nodes. Generate at least 15-20 such inline links.



Formatting Guidelines for maximum visual appeal:

- Wrap memory aids or mnemonics in: <div class="mnemonic-box"><strong>Mnemonic:</strong> description</div>

- Wrap common errors or traps in: <div class="trap-box"><strong>Common Exam Trap:</strong> explanation of the trap</div>

- Wrap high-level tips in: <div class="strategist-tip"><strong>Strategist Tip:</strong> tip text</div>

- Wrap formulas, equations, variables, or article numbers in <code> tags.

- Use tables (<table>, <tr>, <th>, <td>) to compare concepts or summarize facts.

- Use lists (<ul>, <li>) for multiple points.`;



  if (subject.title && (subject.title.toLowerCase().includes("math") || subject.title.toLowerCase().includes("quant"))) {

    prompt += `\n\nMATHEMATICS SPECIFICATION:\nSince this is a Mathematics topic, you MUST add a dedicated section at the very end titled "22. MATHEMATICS PRACTICE (NDA/CDS LEVEL)". In this section, provide exactly 3 fully solved examples (sums) and exactly 2 unsolved practice sums related to this topic. Ensure the difficulty matches the standard of the NDA/CDS examination.`;

  }



  const model = 'gemini-1.5-flash';

  

  try {

    const response = await fetch('/api/gemini', {

      method: 'POST',

      headers: { 'Content-Type': 'application/json' },

      body: JSON.stringify({

        model: model,

        stream: true,

        contents: [{ parts: [{ text: prompt }] }]

      })

    });

    

    if (!response.ok || !response.body) {

      throw new Error("Failed to fetch stream");

    }



    contentArea.innerHTML = `

      <h3 style="color: var(--accent); margin-bottom: 20px;">Detailed AI Explanation</h3>

      <div id="ai-stream-text" style="line-height: 1.8; color: var(--text-primary); font-size: 0.95rem;"></div>

    `;

    const streamContainer = document.getElementById('ai-stream-text');

    

    const reader = response.body.getReader();

    const decoder = new TextDecoder('utf-8');

    let buffer = "";

    let finalText = "";



    while (true) {

      const { done, value } = await reader.read();

      if (done) break;

      

      const chunk = decoder.decode(value, { stream: true });

      buffer += chunk;

      

      const lines = buffer.split('\n');

      // Keep the last line in buffer as it could be incomplete

      buffer = lines.pop(); 

      

      for (const line of lines) {

        if (line.startsWith('data: ')) {

          try {

            const dataStr = line.replace('data: ', '').trim();

            if (dataStr && dataStr !== '[DONE]') {

              const parsed = JSON.parse(dataStr);

              if (parsed.candidates && parsed.candidates[0].content && parsed.candidates[0].content.parts[0]) {

                finalText += parsed.candidates[0].content.parts[0].text;

                // Render the complete accumulated text formatted so far

                streamContainer.innerHTML = formatTextChunk(finalText);

              }

            }

          } catch(e) {

            console.error("[STREAM] Error parsing line:", e);

          }

        }

      }

    }

    

    // Process any remaining data in the buffer

    if (buffer && buffer.startsWith('data: ')) {

      try {

        const dataStr = buffer.replace('data: ', '').trim();

        if (dataStr && dataStr !== '[DONE]') {

          const parsed = JSON.parse(dataStr);

          if (parsed.candidates && parsed.candidates[0].content && parsed.candidates[0].content.parts[0]) {

            finalText += parsed.candidates[0].content.parts[0].text;

          }

        }

      } catch(e) {}

    }



    // Fallback in case of raw JSON response instead of SSE

    if (!finalText) {

      try {

        const parsed = JSON.parse(buffer);

        if (parsed.candidates) finalText = parsed.candidates[0].content.parts[0].text;

      } catch(e) {}

    }

    

    localStorage.setItem(cacheKey, finalText);

    renderAiNotes(finalText, contentArea, btnCopy, btnDownload, topic.title);



  } catch (err) {

    console.error('Gemini API error:', err);

    contentArea.innerHTML = `

      <h3 style="color: var(--danger);">Failed to generate notes</h3>

      <p style="color: var(--text-secondary);">Could not reach the AI service or stream was interrupted. ${err.message}</p>

    `;

  }

}



function formatTextChunk(text) {

  return text

    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')

    .replace(/\*(.*?)\*/g, '<em>$1</em>')

    .replace(/`/g, '')

    .replace(/\n/g, '<br/>');

}



function renderAiNotes(text, contentArea, btnCopy, btnDownload, title) {

  let formattedText = text

    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')

    .replace(/\*(.*?)\*/g, '<em>$1</em>')

    .replace(/`([^`\n]+)`/g, '<code style="background-color:rgba(255,255,255,0.05); padding:2px 4px; border-radius:4px;">$1</code>')

    .replace(/^#{1,3} (.+)$/gm, '<h4 style="color:var(--accent); margin:16px 0 8px;">$1</h4>')

    .replace(/\n/g, '<br/>');



  contentArea.innerHTML = `

    <h3 style="color: var(--accent); margin-bottom: 20px;">Detailed AI Explanation</h3>

    <div id="ai-final-notes" style="line-height: 1.8; color: var(--text-primary); font-size: 0.95rem;">

      ${parseWikiLinks(formattedText)}

    </div>

  `;

  

  if (window.MathJax && typeof window.MathJax.typeset === 'function') {

    window.MathJax.typeset();

  }



  // Initialize Mermaid diagrams if any

  setTimeout(() => {

    if (window.mermaid && typeof window.mermaid.run === 'function') {

      try { window.mermaid.run({ querySelector: '.mermaid' }); } catch(e) { console.warn(e); }

    } else if (window.mermaid && typeof window.mermaid.init === 'function') {

      try { window.mermaid.init(undefined, contentArea.querySelectorAll('.mermaid')); } catch(e) { console.warn(e); }

    }

  }, 100);

  

  // Show Action Buttons

  btnCopy.style.display = 'block';

  btnCopy.onclick = () => {

    navigator.clipboard.writeText(text);

    btnCopy.innerText = "Copied Copied";

    setTimeout(() => btnCopy.innerText = " Copy", 2000);

  };

  

  // Basic mock for PDF download (In real app, would use html2pdf.js)

  btnDownload.style.display = 'block';

  btnDownload.onclick = () => {

    const blob = new Blob([text], { type: 'text/plain' });

    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');

    a.href = url;

    a.download = `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_notes.txt`;

    a.click();

  };

}



window.renderDashboardWeaknessHeatmap = function() {

  const container = document.getElementById("dashboard-weakness-heatmap");

  if (!container) return;

  if (!STATE.weaknessStats || Object.keys(STATE.weaknessStats).length === 0) {

    container.innerHTML = `<p style="color:var(--text-muted); font-size: 0.9rem;">No weakness data available yet. Take some CBT mocks!</p>`;

    return;

  }

  

  let html = "";

  for (const [topicId, stats] of Object.entries(STATE.weaknessStats)) {

    if (stats.attempts > 0) {

      const errorRate = stats.incorrect / stats.attempts;

      if (errorRate > 0) {

        let color = "var(--warning)";

        if (errorRate > 0.5) color = "var(--danger)";

        

        // Try to find topic title

        let topicTitle = topicId;

        if (typeof AI_TOPIC_TEMPLATES !== 'undefined' && AI_TOPIC_TEMPLATES[topicId]) {

          topicTitle = AI_TOPIC_TEMPLATES[topicId].topic;

        }

        

        html += `<div style="background: rgba(255,255,255,0.05); border-left: 3px solid ${color}; padding: 6px 12px; border-radius: 4px; font-size: 0.85rem; display: flex; justify-content: space-between; align-items: center; width: 100%; max-width: 48%; box-sizing: border-box;">

          <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 70%;" title="${topicTitle}">${topicTitle}</span>

          <span style="color: ${color}; font-weight: bold; font-family: var(--font-mono);">${Math.round(errorRate * 100)}% Error</span>

        </div>`;

      }

    }

  }

  

  if (html === "") {

    container.innerHTML = `<p style="color:var(--text-muted); font-size: 0.9rem;">Great job! No major weaknesses detected.</p>`;

  } else {

    container.innerHTML = html;

  }

};



window.updateDashboardSrsQueue = function() {

  const countEl = document.getElementById("srs-due-count");

  if (!countEl) return;

  

  let dueCount = 0;

  const now = Date.now();

  if (STATE.srsData) {

    for (const [topicId, data] of Object.entries(STATE.srsData)) {

      if (data.nextReview && data.nextReview <= now) {

        dueCount++;

      }

    }

  }

  countEl.innerText = dueCount;

  countEl.style.color = dueCount > 0 ? "var(--warning)" : "var(--info)";

};



let currentSrsQueue = [];

let currentSrsIndex = 0;



window.launchSrsReview = function() {

  if (!STATE.srsData) STATE.srsData = {};

  const now = Date.now();

  currentSrsQueue = Object.keys(STATE.srsData).filter(tid => STATE.srsData[tid].nextReview <= now);

  

  if (currentSrsQueue.length === 0) {

    alert("No items due for review! Excellent work.");

    return;

  }

  

  currentSrsIndex = 0;

  document.getElementById('srs-review-modal').style.display = 'flex';

  renderCurrentSrsItem();

};



function renderCurrentSrsItem() {

  const topicId = currentSrsQueue[currentSrsIndex];

  const srsData = STATE.srsData[topicId];

  

  // Try to find topic title and content

  let topicTitle = topicId;

  let questionContent = srsData.question || "Do you remember the key concepts for this topic?";

  let answerContent = srsData.answer || "Review the notes for this topic to refresh your memory.";

  

  if (typeof AI_TOPIC_TEMPLATES !== 'undefined' && AI_TOPIC_TEMPLATES[topicId]) {

    topicTitle = AI_TOPIC_TEMPLATES[topicId].topic;

  }



  document.getElementById('srs-progress').innerText = `${currentSrsIndex + 1} / ${currentSrsQueue.length}`;

  document.getElementById('srs-topic-label').innerText = topicTitle;

  document.getElementById('srs-question-text').innerHTML = questionContent;

  document.getElementById('srs-answer-text').innerHTML = answerContent;

  

  // Reset UI state

  document.getElementById('srs-answer-container').style.display = 'none';

  document.getElementById('srs-controls-reveal').style.display = 'block';

  document.getElementById('srs-controls-grade').style.display = 'none';

}



window.revealSrsAnswer = function() {

  document.getElementById('srs-answer-container').style.display = 'block';

  document.getElementById('srs-controls-reveal').style.display = 'none';

  document.getElementById('srs-controls-grade').style.display = 'flex';

};



window.gradeSrsItem = function(quality) {

  const topicId = currentSrsQueue[currentSrsIndex];

  let srs = STATE.srsData[topicId];

  const now = Date.now();

  

  srs.repetitions = (srs.repetitions || 0) + 1;

  srs.efactor = Math.max(1.3, (srs.efactor || 2.5) + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));

  

  if (quality < 3) {

      srs.repetitions = 0;

      srs.interval = 1;

  } else {

      if (srs.repetitions === 1) srs.interval = 1;

      else if (srs.repetitions === 2) srs.interval = 6;

      else srs.interval = Math.round(srs.interval * srs.efactor);

  }

  

  // Set next review to X days from now

  srs.nextReview = now + srs.interval * 24 * 60 * 60 * 1000;

  

  saveState(); // Ensure state is persisted immediately

  updateDashboardMetrics(); // update UI counters

  currentSrsIndex++;

  

  if (currentSrsIndex < currentSrsQueue.length) {

    renderCurrentSrsItem();

  } else {

    document.getElementById('srs-review-modal').style.display = 'none';

    alert("SRS Review Complete! Scheduling metadata updated.");

  }

};



// ==========================================

// 12. AI TACTICAL STRATEGY BUILDER

// ==========================================

async function generateAiStrategy() {

  const container = document.getElementById("strategy-report-container");

  container.style.display = "block";

  container.className = "ai-response-area loading";

  container.innerHTML = `

    <div style="text-align: center; margin-top: 20px;">

      <div class="cbt-spinner" style="border-color: var(--info); border-top-color: transparent; width: 40px; height: 40px; border-width: 4px; margin: 0 auto 16px;"></div>

      <p style="color: var(--info); font-family: var(--font-logo); letter-spacing: 1px; font-weight: 600;">ANALYZING CADET PROGRESS...</p>

      <p style="color: var(--text-muted); font-size: 0.85rem;">Gemini AI is reviewing your syllabus mastery and CBT scores...</p>

    </div>

  `;



  // Calculate Progress Metrics

  let totalTopics = 0;

  let completedTopics = 0;

  for (const subjectId in NOTES_DATABASE) {

    NOTES_DATABASE[subjectId].chapters.forEach(c => {

      c.topics.forEach(t => {

        totalTopics++;

        if (STATE.syllabusProgress[t.id] === 'completed') completedTopics++;

      });

    });

  }

  const syllabusPct = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  const formulasRead = STATE.readFormulasCount || 0;

  

  let cbtAvg = 0;

  if (STATE.cbtScores && STATE.cbtScores.length > 0) {

    const sum = STATE.cbtScores.reduce((acc, val) => acc + val, 0);

    cbtAvg = Math.round(sum / STATE.cbtScores.length);

  }



  const promptText = `You are an expert, strict, and motivating military exam strategist for the NDA, CDS, and AFCAT exams.

The user is a cadet preparing for these exams.

Here is their current operational progress:

- Syllabus Mastery: ${completedTopics} out of ${totalTopics} topics completed (${syllabusPct}%).

- High-Yield Formulas Memorized: ${formulasRead}.

- Average CBT Mock Test Score: ${cbtAvg}%.



Provide a harsh but highly effective tactical action plan for the next 7 days. 

Tell them exactly what they are failing at based on these numbers, what subjects they need to hammer hard, and how to improve.

Format the response cleanly with markdown headings, bullet points, and strong military phrasing. Keep it concise (under 250 words). Do NOT use any emojis in the response.`;



  try {

    const response = await fetch('/api/gemini', {

      method: 'POST',

      headers: { 'Content-Type': 'application/json' },

      body: JSON.stringify({ prompt: promptText, model: 'gemini-2.5-flash', contents: [{ parts: [{ text: promptText }] }] })

    });



    if (!response.ok) throw new Error("Proxy error");



    const data = await response.json();

    let replyText = data.candidates?.[0]?.content?.parts?.[0]?.text || data.text || "No response received.";

    

    // Format Markdown

    let formattedText = replyText

      .replace(/\*\*(.*?)\*\*/g, '<strong style="color:var(--info);">$1</strong>')

      .replace(/\*(.*?)\*/g, '<em>$1</em>')

      .replace(/^#{1,3} (.+)$/gm, '<h4 style="color:var(--accent); margin:16px 0 8px; border-bottom:1px solid rgba(255,255,255,0.1); padding-bottom:4px;">$1</h4>')

      .replace(/\n/g, '<br/>');



    container.className = "ai-response-area fade-in";

    container.innerHTML = `

      <div style="padding: 16px;">

        <h3 style="color: var(--info); font-family: var(--font-logo); margin-bottom: 16px; letter-spacing: 1px;">[ STRATEGY UPLINK SECURED ]</h3>

        <div style="line-height: 1.8;">${formattedText}</div>

      </div>

    `;

  } catch (error) {

    console.error("Strategy AI Error:", error);

    container.className = "ai-response-area";

    container.innerHTML = `<p style="color: var(--danger);">Failed to connect to Strategy AI. Ensure your Node.js proxy server is running on port 4000.</p>`;

  }

}



// ==========================================

// 12. VOCAB BUILDER MODULE

// ==========================================

let vocabData = null;



// -- Drill-Down View Logic for Vocab Builder --

window.openVocabMode = function(mode, pushState = true) {

  if (pushState) window.location.hash = 'vocab-builder/' + mode;

  document.querySelectorAll('#screen-vocab-builder .full-page-view').forEach(el => {

    el.style.display = 'none';

    el.classList.remove('active');

  });

  

  if (mode === 'word') {

    const wordView = document.getElementById('vocab-view-word');

    if(wordView) {

      wordView.style.display = 'block';

      wordView.classList.add('active');

    }

    // ensure word is loaded

    if(document.getElementById('vocab-word').innerText === 'Loading...') {

      loadRandomWord();

    }

  } else if (mode === 'quiz') {

    const quizView = document.getElementById('vocab-view-quiz');

    if(quizView) {

      quizView.style.display = 'block';

      quizView.classList.add('active');

    }

  } else if (mode === 'dictionary') {
    const dictView = document.getElementById('vocab-view-dictionary');

    if (dictView) {

      dictView.style.display = 'block';

      dictView.classList.add('active');

      setTimeout(() => {

        const input = document.getElementById('dict-search-input');

        if(input) input.focus();

      }, 100);

    }

  }

};



window.searchDictionary = async function() {

  const inputEl = document.getElementById('dict-search-input');

  const term = inputEl.value.trim();

  if (!term) return;

  

  const loading = document.getElementById('dict-loading');

  const results = document.getElementById('dict-results');

  const errorEl = document.getElementById('dict-error');

  

  loading.style.display = 'block';

  results.style.display = 'none';

  errorEl.style.display = 'none';

  

  try {

    if (window.location.protocol === 'file:') {

      throw new Error("Local file:// detected. AI features require a backend server. Please run 'npm start' and visit http://localhost:3000 to use this feature.");

    }

    const prompt = `You are an expert English dictionary and vocab builder.

Provide the exact meaning, part of speech, 3-5 synonyms, and 3-5 antonyms for the word or idiom: "${term}". 

If it is an idiom, for part of speech put "Idiom", and for synonyms/antonyms provide related phrases or words.

Return the output strictly as a JSON object with the exact keys:

{

  "word": "The actual word/idiom properly capitalized",

  "pos": "Part of speech (e.g. Noun, Verb, Idiom)",

  "meaning": "Clear and detailed meaning",

  "synonyms": ["syn1", "syn2", "syn3"],

  "antonyms": ["ant1", "ant2", "ant3"]

}

Do not return any markdown formatting outside the JSON, just the raw JSON object.`;



    const response = await fetch('/api/gemini', {

      method: 'POST',

      headers: { 'Content-Type': 'application/json' },

      body: JSON.stringify({

        model: 'gemini-1.5-flash',

        contents: [{ parts: [{ text: prompt }] }],

        generationConfig: { temperature: 0.1 }

      })

    });



    if (!response.ok) throw new Error("Failed to contact AI.");



    const data = await response.json();

    let jsonStr = data.candidates?.[0]?.content?.parts?.[0]?.text || data.text || "";

    jsonStr = jsonStr.replace(/\`\`\`json/g, "").replace(/\`\`\`/g, "").trim();

    

    let resultObj;

    try {

      resultObj = JSON.parse(jsonStr);

    } catch (e) {

      throw new Error("AI returned an invalid format. Please try again.");

    }

    

    document.getElementById('dict-word').textContent = resultObj.word || term;

    document.getElementById('dict-pos').textContent = resultObj.pos ? `Part of Speech: ${resultObj.pos}` : "";

    document.getElementById('dict-meaning').textContent = resultObj.meaning || "No meaning found.";

    

    document.getElementById('dict-synonyms').innerHTML = (resultObj.synonyms && resultObj.synonyms.length > 0) 

      ? resultObj.synonyms.join(', ') : "<em>None</em>";

      

    document.getElementById('dict-antonyms').innerHTML = (resultObj.antonyms && resultObj.antonyms.length > 0) 

      ? resultObj.antonyms.join(', ') : "<em>None</em>";

      

    loading.style.display = 'none';

    results.style.display = 'flex';

    

  } catch (e) {

    if (e.message.includes("Failed to fetch") || e.name === "TypeError") {

        errorEl.textContent = "Network error: Failed to fetch. If you are testing locally, please run 'npm start' to start the backend server.";

    } else {

        errorEl.textContent = e.message;

    }

    errorEl.style.display = 'block';

    loading.style.display = 'none';

  }

};



window.backToVocabModes = function(pushState = true) {

  if (pushState) {

    window.smartBack('vocab-builder');

    return;

  }

  document.querySelectorAll('#screen-vocab-builder .full-page-view').forEach(el => {

    el.style.display = 'none';

    el.classList.remove('active');

  });

  const modesView = document.getElementById('vocab-view-modes');

  if (modesView) {

    modesView.style.display = 'block';

    modesView.classList.add('active');

  }

};



let currentVocabQuizQuestions = [];



// ==========================================

// 15. ENGLISH VOCAB BUILDER MODULE

// ==========================================



let activeVocabWord = null;



function renderVocabBuilder() {

  if (!activeVocabWord) {

    getWordOfTheDay();

  } else {

    displayVocabWord(activeVocabWord);

  }

}



function getWordOfTheDay() {

  if (typeof ENGLISH_VOCAB_DB === 'undefined' || ENGLISH_VOCAB_DB.length === 0) {

    document.getElementById('vocab-word').innerText = "Database Offline";

    return;

  }

  

  // Create a predictable index based on today's date

  const today = new Date();

  const dateString = today.getFullYear() + "-" + today.getMonth() + "-" + today.getDate();

  let hash = 0;

  for (let i = 0; i < dateString.length; i++) {

    hash = dateString.charCodeAt(i) + ((hash << 5) - hash);

  }

  hash = Math.abs(hash);

  

  const index = hash % ENGLISH_VOCAB_DB.length;

  activeVocabWord = ENGLISH_VOCAB_DB[index];

  

  const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };

  document.getElementById('vocab-date-label').innerText = today.toLocaleDateString('en-US', dateOptions);

  

  displayVocabWord(activeVocabWord);

}



function loadRandomWord() {

  if (typeof ENGLISH_VOCAB_DB === 'undefined' || ENGLISH_VOCAB_DB.length === 0) return;

  

  const index = Math.floor(Math.random() * ENGLISH_VOCAB_DB.length);

  activeVocabWord = ENGLISH_VOCAB_DB[index];

  

  document.getElementById('vocab-date-label').innerText = "Random Word Mode";

  

  displayVocabWord(activeVocabWord);

}



function displayVocabWord(wordObj) {

  document.getElementById('vocab-word').innerText = wordObj.word.charAt(0).toUpperCase() + wordObj.word.slice(1);

  document.getElementById('vocab-pos').innerText = wordObj.pos || 'Unknown POS';

  document.getElementById('vocab-meaning').innerText = wordObj.meaning || 'No meaning provided.';

  

  const syns = wordObj.synonyms || wordObj.expected || 'None';

  document.getElementById('vocab-synonyms').innerText = syns;

  

  const ants = wordObj.antonyms || 'None';

  document.getElementById('vocab-antonyms').innerText = ants;

}



function startVocabQuiz() {

  if (typeof ENGLISH_VOCAB_DB === 'undefined' || ENGLISH_VOCAB_DB.length < 20) {

    alert("Vocab database is loading or offline.");

    return;

  }

  

  const quizContainer = document.getElementById('vocab-quiz-container');

  quizContainer.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">Generating high-yield drill...</p>';

  

  // Clear previous quiz state

  window.vocabQuizState = {};

  

  // Pick 5 random questions

  const questions = [];

  while(questions.length < 5) {

    const w = ENGLISH_VOCAB_DB[Math.floor(Math.random() * ENGLISH_VOCAB_DB.length)];

    // Ensure word has synonyms/antonyms

    if (!w.synonyms || w.synonyms === '—' || !w.antonyms || w.antonyms === '—') continue;

    

    // Type 0: Synonym, Type 1: Antonym

    const type = Math.random() > 0.5 ? 'synonym' : 'antonym';

    const correctAns = type === 'synonym' ? w.synonyms.split(',')[0].trim() : w.antonyms.split(',')[0].trim();

    

    // Pick 3 wrong options from other words

    const options = [correctAns];

    while(options.length < 4) {

      const wrongW = ENGLISH_VOCAB_DB[Math.floor(Math.random() * ENGLISH_VOCAB_DB.length)];

      if (wrongW.word !== w.word) {

        let wrongAns = '';

        if (type === 'synonym' && wrongW.synonyms && wrongW.synonyms !== '—') {

          wrongAns = wrongW.synonyms.split(',')[0].trim();

        } else if (type === 'antonym' && wrongW.antonyms && wrongW.antonyms !== '—') {

          wrongAns = wrongW.antonyms.split(',')[0].trim();

        } else {

          wrongAns = wrongW.word;

        }

        

        if (wrongAns && !options.includes(wrongAns)) {

          options.push(wrongAns);

        }

      }

    }

    

    // Shuffle options

    options.sort(() => Math.random() - 0.5);

    

    questions.push({

      word: w.word,

      type: type,

      options: options,

      correct: correctAns

    });

  }

  

  // Render Quiz

  let html = `<div style="background: rgba(0,0,0,0.2); padding: 16px; border-radius: 8px;">`;

  questions.forEach((q, idx) => {

    html += `

      <div class="vocab-q-card" style="margin-bottom: 24px; padding-bottom: 24px; border-bottom: 1px solid rgba(255,255,255,0.05);">

        <div style="font-weight: 600; color: var(--text-primary); margin-bottom: 12px; font-size: 1.05rem;">

          <span style="color: var(--accent); margin-right: 8px;">Q${idx+1}.</span> 

          What is the closest <strong style="color: ${q.type === 'synonym' ? 'var(--info)' : 'var(--danger)'}; text-transform: uppercase;">${q.type}</strong> of the word <em>"${q.word.toUpperCase()}"</em>?

        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 8px;">

    `;

    

    q.options.forEach((opt, oIdx) => {

      html += `

        <button class="exam-btn vocab-opt-btn" id="vocab-opt-${idx}-${oIdx}" style="text-align: left; background: rgba(255,255,255,0.03);" onclick="checkVocabAnswer(${idx}, ${oIdx}, '${opt.replace(/'/g, "\\'")}', '${q.correct.replace(/'/g, "\\'")}')">

          ${String.fromCharCode(65 + oIdx)}. ${opt}

        </button>

      `;

    });

    

    html += `

        </div>

        <div id="vocab-feedback-${idx}" style="margin-top: 12px; font-size: 0.9rem; display: none;"></div>

      </div>

    `;

  });

  

  html += `

    <div style="text-align: center; margin-top: 20px;">

      <button class="btn-primary" onclick="startVocabQuiz()" style="width: auto; padding: 10px 24px;">Generate New Drill</button>

    </div>

  </div>`;

  

  quizContainer.innerHTML = html;

}



window.vocabQuizState = {};



function checkVocabAnswer(qIdx, oIdx, selectedOpt, correctOpt) {

  // Prevent double clicking

  if (window.vocabQuizState[qIdx]) return;

  window.vocabQuizState[qIdx] = true;

  

  const isCorrect = selectedOpt === correctOpt;

  const btn = document.getElementById(`vocab-opt-${qIdx}-${oIdx}`);

  const feedback = document.getElementById(`vocab-feedback-${qIdx}`);

  

  // Disable all buttons in this question

  for(let i=0; i<4; i++) {

    const b = document.getElementById(`vocab-opt-${qIdx}-${i}`);

    if(b) b.style.opacity = "0.5";

    if(b && b.innerText.includes(correctOpt)) {

      b.style.background = "rgba(34, 197, 94, 0.2)";

      b.style.borderColor = "var(--accent)";

      b.style.opacity = "1";

    }

  }

  

  if (isCorrect) {

    btn.style.background = "rgba(34, 197, 94, 0.2)";

    btn.style.borderColor = "var(--accent)";

    feedback.innerHTML = `<span style="color: var(--accent); font-weight: 600;">Correct!</span>`;

  } else {

    btn.style.background = "rgba(239, 68, 68, 0.2)";

    btn.style.borderColor = "var(--danger)";

    btn.style.opacity = "1";

    feedback.innerHTML = `<span style="color: var(--danger); font-weight: 600;">Incorrect.</span> The correct answer was <strong>${correctOpt}</strong>.`;

  }

  

  feedback.style.display = "block";

}



window.renderVocabBuilder = renderVocabBuilder;

window.getWordOfTheDay = getWordOfTheDay;

window.loadRandomWord = loadRandomWord;

window.displayVocabWord = displayVocabWord;

window.startVocabQuiz = startVocabQuiz;

window.checkVocabAnswer = checkVocabAnswer;



// ==========================================

// TACTICAL SCRATCHPAD CANVAS DRAWING LOGIC

// ==========================================

let scratchpadIsDrawing = false;

let scratchpadContext = null;

let scratchpadCanvas = null;



function initScratchpad() {

  scratchpadCanvas = document.getElementById('cbt-scratchpad-canvas');

  if (!scratchpadCanvas) return;

  scratchpadContext = scratchpadCanvas.getContext('2d');

  

  const rect = scratchpadCanvas.getBoundingClientRect();

  scratchpadCanvas.width = rect.width;

  scratchpadCanvas.height = rect.height;

  

  scratchpadContext.strokeStyle = '#0ea5e9'; // Accent Sky Blue

  scratchpadContext.lineWidth = 4;

  scratchpadContext.lineCap = 'round';

  scratchpadContext.lineJoin = 'round';

  

  // Mouse Event Listeners

  scratchpadCanvas.addEventListener('mousedown', startDrawing);

  scratchpadCanvas.addEventListener('mousemove', draw);

  scratchpadCanvas.addEventListener('mouseup', stopDrawing);

  scratchpadCanvas.addEventListener('mouseout', stopDrawing);

  

  // Touch Event Listeners for mobile/tablet support

  scratchpadCanvas.addEventListener('touchstart', (e) => {

    e.preventDefault();

    const touch = e.touches[0];

    const mouseEvent = new MouseEvent('mousedown', {

      clientX: touch.clientX,

      clientY: touch.clientY

    });

    scratchpadCanvas.dispatchEvent(mouseEvent);

  });

  scratchpadCanvas.addEventListener('touchmove', (e) => {

    e.preventDefault();

    const touch = e.touches[0];

    const mouseEvent = new MouseEvent('mousemove', {

      clientX: touch.clientX,

      clientY: touch.clientY

    });

    scratchpadCanvas.dispatchEvent(mouseEvent);

  });

  scratchpadCanvas.addEventListener('touchend', (e) => {

    e.preventDefault();

    const mouseEvent = new MouseEvent('mouseup', {});

    scratchpadCanvas.dispatchEvent(mouseEvent);

  });

}



function startDrawing(e) {

  scratchpadIsDrawing = true;

  if (!scratchpadContext) return;

  const rect = scratchpadCanvas.getBoundingClientRect();

  scratchpadContext.beginPath();

  scratchpadContext.moveTo(e.clientX - rect.left, e.clientY - rect.top);

}



function draw(e) {

  if (!scratchpadIsDrawing || !scratchpadContext) return;

  const rect = scratchpadCanvas.getBoundingClientRect();

  

  const sizeSelect = document.getElementById('scratchpad-size');

  if (sizeSelect) {

    scratchpadContext.lineWidth = parseInt(sizeSelect.value);

  }

  

  scratchpadContext.lineTo(e.clientX - rect.left, e.clientY - rect.top);

  scratchpadContext.stroke();

}



function stopDrawing() {

  scratchpadIsDrawing = false;

}



function toggleScratchpad() {

  const container = document.getElementById('cbt-scratchpad-container');

  if (!container) return;

  

  if (container.style.display === 'none' || container.style.display === '') {

    container.style.display = 'flex';

    setTimeout(() => {

      initScratchpad();

    }, 100);

  } else {

    container.style.display = 'none';

  }

}



function clearScratchpad() {

  if (!scratchpadCanvas || !scratchpadContext) return;

  scratchpadContext.clearRect(0, 0, scratchpadCanvas.width, scratchpadCanvas.height);

}



window.toggleScratchpad = toggleScratchpad;

window.clearScratchpad = clearScratchpad;



// =============================================================================

// TACTICAL WAR ROOM & AUDIO HUD SYSTEMS

// =============================================================================



// Map Hotspot Data

const MAP_BRIEFINGS = {

  siachen: {

    title: "Siachen Glacier (Operation Meghdoot)",

    desc: "1. Siachen Glacier is the highest battlefield in the world, located in the eastern Karakoram range.\n2. In April 1984, India launched Operation Meghdoot to pre-empt Pakistan's troop movement.\n3. The military operation secured control of the entire glacier and its key passes.\n4. Saltoro Ridge, which guards the glacier from the west, is fully controlled by Indian posts.\n5. Important passes to remember: Bilafond La, Sia La, and Gyong La.\n6. Aspirants must study extreme high-altitude logistics, avalanche risks, and hypoxia effects.\n7. The region acts as a wedge between Pakistan-occupied Kashmir and Shaksgam Valley (China).\n8. Troops are deployed at altitudes exceeding 18,000 feet in freezing sub-zero conditions.\n9. Operation Meghdoot remains one of the most successful mountain warfare campaigns in history.\n10. The strategic control of Siachen prevents a joint militarized front by Pakistan and China."

  },

  kargil: {

    title: "Kargil Sector (Operation Vijay)",

    desc: "1. The Kargil War of 1999 was fought along the Line of Control (LoC) in Ladakh.\n2. Operation Vijay was launched to clear infiltrations from key peaks like Tiger Hill and Tololing.\n3. The conflict took place at extreme altitudes (11,000 to 18,000 feet) in rugged terrain.\n4. NH 1D (Srinagar-Leh Highway) was the primary target of Pakistani shelling from high heights.\n5. Defence exams cover Bofors artillery, MiG-29 air superiority, and Operation Safed Sagar (IAF).\n6. The war ended on 26th July 1999, commemorated annually as Kargil Vijay Diwas.\n7. It highlighted critical gaps in military intelligence, border surveillance, and UAV requirements.\n8. The Kargil Review Committee recommendations led to the creation of the Chief of Defence Staff (CDS).\n9. Captain Vikram Batra and Lt. Manoj Pandey were awarded Param Vir Chakra posthumously.\n10. Mountain warfare doctrine and artillery integration are key syllabus topics based on this war."

  },

  galwan: {

    title: "Galwan Valley (Border Standoff)",

    desc: "1. The Galwan River Valley in eastern Ladakh is located along the Line of Actual Control (LAC).\n2. A major military standoff occurred in June 2020, resulting in hand-to-hand combat casualties.\n3. The region is named after Ghulam Rasool Galwan, a Ladakhi explorer of the late 19th century.\n4. The valley is highly strategic as it lies close to the Darbuk-Shyok-Daulat Beg Oldie (DSDBO) road.\n5. The DSDBO road is critical for India to connect Leh to the Karakoram Pass.\n6. Border agreements like 1993, 1996, and 2005 disallow firing of weapons within 2 km of LAC.\n7. In exams, geography of Shyok river, Chang Chenmo range, and Pangong Tso are heavily featured.\n8. The standoff led to massive military mirror-deployments and infrastructure build-ups on both sides.\n9. Infrastructure upgrades include bridges, all-weather tunnels (like Atal Tunnel), and troop shelters.\n10. Understanding border management agencies (ITBP and Indian Army) is critical for defence papers."

  },

  chabahar: {

    title: "Chabahar Port (Iran - Strategic Transit Node)",

    desc: "1. Chabahar Port is located in southeastern Iran on the Gulf of Oman, outside the Persian Gulf.\n2. It provides India direct access to Afghanistan and Central Asia, bypassing Pakistan.\n3. India signed a tripartite agreement in 2016 to develop the port and the Chabahar-Zahedan railway.\n4. It serves as a key gateway for the International North-South Transport Corridor (INSTC).\n5. Strategically, it counterbalances China's development of Gwadar Port in Pakistan (72 km away).\n6. For the Indian Navy, it secures energy transit lanes in the Gulf of Oman and northern Arabian Sea.\n7. Afghanistan is connected via the Zaranj-Delaram highway built by India's Border Roads Organisation (BRO).\n8. It is India's first overseas port project, showing strategic depth in maritime foreign policy.\n9. Chabahar is a tax-free zone, facilitating duty-free trading, warehousing, and trade routes.\n10. Maritime diplomacy, maritime security, and security of Indian Ocean choke points are tested."

  },

  malacca: {

    title: "Malacca Strait (Indian Ocean Choke Point)",

    desc: "1. The Strait of Malacca is the primary maritime shipping channel between the Indian Ocean and South China Sea.\n2. Over 25% of global trade and energy passes through this narrow 1.5-mile choke point.\n3. The Andaman and Nicobar Command (ANC), India's only tri-service command, guards its western entrance.\n4. In the event of conflict, India's naval dominance at the strait poses a 'Malacca Dilemma' for China.\n5. Security patrols (like Coordinated Patrols - CORPAT) are held with Indonesia, Thailand, and Malaysia.\n6. The Navy utilizes strategic bases in Great Nicobar (INS Baaz) to monitor ship transits.\n7. Deep-sea cables, submarine paths, and sea lines of communication (SLOC) are monitored here.\n8. Piracy, maritime terrorism, and freedom of navigation are major regional security challenges.\n9. The strait is bordered by Singapore, Malaysia, and Indonesia, forming a key economic corridor.\n10. Geopolitics of the Indo-Pacific and maritime domain awareness (MDA) are regular CDS exam topics."

  }

};



// Flashcard Decks Data

const FLASHCARD_DECKS = {

  important_dates: [

    { q: "Pravasi Bharatiya Divas (Jan 9)", a: "Marks return of Mahatma Gandhi from South Africa in 1915; honors overseas Indian diaspora contributions." },

    { q: "Indian Army Day (Jan 15)", a: "Marks Field Marshal K. M. Cariappa taking over command in 1949, transferring authority from British military." },

    { q: "National Voters' Day (Jan 25)", a: "Marks the foundation day of the Election Commission of India in 1950, promoting democratic participation." },

    { q: "National Technology Day (May 11)", a: "Commemorates the successful Pokhran-II nuclear tests in 1998 under Operation Shakti." },

    { q: "Constitution Day (Nov 26)", a: "Commemorates the formal adoption of the Constitution by the Constituent Assembly in 1949." }

  ],

  military_operations: [

    { q: "Operation Trident (1971)", a: "Decisive Indian Navy attack on Karachi harbor using missile boats, now celebrated as Navy Day on Dec 4." },

    { q: "Operation Meghdoot (1984)", a: "Indian Army operation securing the strategic Siachen Glacier, preempting Pakistani troop movements." },

    { q: "Operation Cactus (1988)", a: "India's airborne and naval military assistance securing the Maldives against a coup attempt by mercenaries." },

    { q: "Operation Vijay (1999)", a: "Military campaign that successfully evicted infiltrators from Kargil, culminating on July 26." },

    { q: "Operation Pawan (1987)", a: "Peacekeeping mandate of the IPKF in northern and eastern Sri Lanka to disarm militant groups." }

  ],

  strategic_weapons: [

    { q: "BrahMos supersonic cruise missile", a: "Joint venture between DRDO (India) and NPO Mashinostroyeniya (Russia). Multi-platform, supersonic (~Mach 3)." },

    { q: "Agni-V ballistic missile", a: "India's intercontinental ballistic missile (ICBM) with a solid-fueled range exceeding 5,000 km." },

    { q: "S-400 Triumf air defence", a: "Mobile surface-to-air missile (SAM) defense system procured from Russia, covering range up to 400 km." },

    { q: "INS Arihant (S73)", a: "India's lead ship of nuclear-powered ballistic missile submarines, completing the nuclear triad." },

    { q: "Tejas LCA", a: "Indigenously developed delta-wing, single-engine multirole light combat aircraft developed by HAL." }

  ],

  defence_abbreviations: [

    { q: "IGMDP", a: "Integrated Guided Missile Development Programme - conceived by Dr. Kalam (developed Prithvi, Trishul, Akash, Nag, Agni)." },

    { q: "IDS", a: "Integrated Defence Staff - established in 2001 to promote synergy and coordination among the three service branches." },

    { q: "MAD", a: "Mutual Assured Destruction - nuclear deterrence doctrine guaranteeing complete annihilation of both attacker and defender." },

    { q: "EEZ", a: "Exclusive Economic Zone - sea zone over which a state has special rights (up to 200 nautical miles from coastline)." },

    { q: "CORPAT", a: "Coordinated Patrol - bilateral maritime patrols held by the Indian Navy with neighboring friendly nations." }

  ]

};



// Leitner Spaced Repetition State

let leitnerState = {};

let currentDeck = "important_dates";

let currentCardIndex = -1;



function initWarRoom() {

  switchWarRoomTab('map');

  loadFlashcardDeck();

  initSimulatorCanvas();

}



function switchWarRoomTab(tabId) {

  document.querySelectorAll('.tab-btn').forEach(btn => {

    if (btn.id.startsWith('war-room-tab-')) {

      btn.classList.remove('active');

    }

  });

  const activeBtn = document.getElementById(`war-room-tab-${tabId}`);

  if (activeBtn) activeBtn.classList.add('active');



  document.querySelectorAll('.war-room-pane').forEach(pane => {

    pane.classList.remove('active');

  });

  const activePane = document.getElementById(`pane-war-room-${tabId}`);

  if (activePane) activePane.classList.add('active');



  if (tabId === 'simulator') {

    setTimeout(initSimulatorCanvas, 100);

  }

}



// Map Hotspots

function selectMapHotspot(id) {

  const data = MAP_BRIEFINGS[id];

  if (!data) return;



  const titleEl = document.getElementById('map-briefing-title');

  const contentEl = document.getElementById('map-briefing-content');

  if (titleEl) titleEl.innerText = data.title;

  if (contentEl) {

    const listHtml = data.desc.split('\n').map(line => `<li style="margin-bottom: 8px; line-height:1.5; font-size:0.9rem;">${parseWikiLinks(line)}</li>`).join('');

    contentEl.innerHTML = `

      <ul style="list-style-type: none; padding-left: 0; text-align: left; margin: 0;">

        ${listHtml}

      </ul>

    `;

  }



  // Visual feedback on Map hotspots

  document.querySelectorAll('.map-hotspot').forEach(hotspot => {

    hotspot.querySelector('circle:nth-child(2)').style.fill = hotspot.id === `hotspot-${id}` ? 'var(--accent)' : '';

  });

}



// Leitner Spaced Repetition logic

function loadFlashcardDeck() {

  currentDeck = document.getElementById('flashcard-deck-selector').value;

  

  // Load levels from localStorage

  const saved = localStorage.getItem('tac-leitner-boxes');

  if (saved) {

    try { leitnerState = JSON.parse(saved); } catch(e) { leitnerState = {}; }

  } else {

    leitnerState = {};

  }



  // Initialize missing cards to Box 1

  FLASHCARD_DECKS[currentDeck].forEach(card => {

    const key = `${currentDeck}_${card.q}`;

    if (!leitnerState[key]) {

      leitnerState[key] = 1;

    }

  });



  saveLeitnerState();

  updateLeitnerStats();

  pickNextFlashcard();

}



function saveLeitnerState() {

  localStorage.setItem('tac-leitner-boxes', JSON.stringify(leitnerState));

}



function updateLeitnerStats() {

  const counts = {1: 0, 2: 0, 3: 0, 4: 0, 5: 0};

  FLASHCARD_DECKS[currentDeck].forEach(card => {

    const key = `${currentDeck}_${card.q}`;

    const box = leitnerState[key] || 1;

    counts[box] = (counts[box] || 0) + 1;

  });



  const container = document.getElementById('leitner-stats-container');

  if (container) {

    container.innerHTML = Object.keys(counts).map(box => `

      <div class="leitner-box-item">

        <span>Box ${box} (${box === '1' ? 'Review Daily' : box === '5' ? 'Mastered' : 'Intermediate'})</span>

        <span class="leitner-box-badge">${counts[box]} cards</span>

      </div>

    `).join('');

  }

}



function pickNextFlashcard() {

  const cards = FLASHCARD_DECKS[currentDeck];

  

  // Group cards by box

  const boxes = {1: [], 2: [], 3: [], 4: [], 5: []};

  cards.forEach((card, index) => {

    const key = `${currentDeck}_${card.q}`;

    const box = leitnerState[key] || 1;

    boxes[box].push(index);

  });



  // Leitner weight probabilities: Box 1 (55%), Box 2 (25%), Box 3 (10%), Box 4 (7%), Box 5 (3%)

  const roll = Math.random() * 100;

  let targetBox = 1;

  if (roll < 55) targetBox = 1;

  else if (roll < 80) targetBox = 2;

  else if (roll < 90) targetBox = 3;

  else if (roll < 97) targetBox = 4;

  else targetBox = 5;



  let chosenPool = boxes[targetBox];

  if (chosenPool.length === 0) {

    // Fallback to any non-empty box

    for (let b = 1; b <= 5; b++) {

      if (boxes[b].length > 0) {

        chosenPool = boxes[b];

        break;

      }

    }

  }



  if (chosenPool && chosenPool.length > 0) {

    currentCardIndex = chosenPool[Math.floor(Math.random() * chosenPool.length)];

    const card = cards[currentCardIndex];

    

    // Reset Card Flip State

    const cardEl = document.getElementById('war-room-flashcard');

    if (cardEl) cardEl.parentElement.classList.remove('flipped');



    document.getElementById('flashcard-front-text').innerText = card.q;

    document.getElementById('flashcard-back-text').innerText = card.a;



    // Show reveal button, hide grading

    document.getElementById('flashcard-reveal-btn').style.display = 'block';

    document.getElementById('flashcard-grading-controls').style.display = 'none';

  }

}



function flipFlashcard() {

  const cardEl = document.getElementById('war-room-flashcard');

  if (cardEl) {

    cardEl.parentElement.classList.toggle('flipped');

  }

}



function revealFlashcard() {

  const cardEl = document.getElementById('war-room-flashcard');

  if (cardEl) {

    cardEl.parentElement.classList.add('flipped');

  }

  document.getElementById('flashcard-reveal-btn').style.display = 'none';

  document.getElementById('flashcard-grading-controls').style.display = 'flex';

}



function gradeFlashcard(boxAction) {

  const cards = FLASHCARD_DECKS[currentDeck];

  if (currentCardIndex === -1 || !cards[currentCardIndex]) return;



  const card = cards[currentCardIndex];

  const key = `${currentDeck}_${card.q}`;

  let currentBox = leitnerState[key] || 1;



  if (boxAction === 1) {

    currentBox = 1; // Send back to box 1

  } else if (boxAction === 2) {

    currentBox = Math.min(5, currentBox + 1); // Upgrade box level

  } else if (boxAction === 5) {

    currentBox = 5; // Direct Mastery

  }



  leitnerState[key] = currentBox;

  saveLeitnerState();

  updateLeitnerStats();

  pickNextFlashcard();

}



function resetLeitnerProgress() {

  if (confirm("Reset spaced repetition memory state for this deck?")) {

    FLASHCARD_DECKS[currentDeck].forEach(card => {

      const key = `${currentDeck}_${card.q}`;

      leitnerState[key] = 1;

    });

    saveLeitnerState();

    updateLeitnerStats();

    pickNextFlashcard();

  }

}



// Interactive Weapons & Radar Simulator

let simCanvas, simCtx;

let simInterval = null;

let missilePos = { x: 0, y: 0 };

let missileVelocity = { x: 0, y: 0 };

let isMissileFlying = false;

let simPath = [];

let simG = 0.08; // Custom gravity factor for canvas dimensions



function initSimulatorCanvas() {

  simCanvas = document.getElementById('weapons-sim-canvas');

  if (!simCanvas) return;

  simCtx = simCanvas.getContext('2d');

  

  // Set dimensions

  const rect = simCanvas.getBoundingClientRect();

  simCanvas.width = rect.width || 460;

  simCanvas.height = rect.height || 320;

  

  drawSimulator();

}



function drawSimulator() {

  if (!simCtx || !simCanvas) return;

  simCtx.clearRect(0, 0, simCanvas.width, simCanvas.height);

  

  // Draw ground

  simCtx.fillStyle = '#1e293b';

  simCtx.fillRect(0, simCanvas.height - 20, simCanvas.width, 20);

  

  // Sliders values

  const angle = parseInt(document.getElementById('input-sim-angle').value);

  const velocityPct = parseInt(document.getElementById('input-sim-velocity').value);

  const radarRadius = parseInt(document.getElementById('input-sim-radar').value);

  

  document.getElementById('label-sim-angle').innerText = `${angle}°`;

  document.getElementById('label-sim-velocity').innerText = `${velocityPct}%`;

  document.getElementById('label-sim-radar').innerText = `${radarRadius} km`;



  // Draw early warning Radar Dome (centered at X=200)

  const radarX = 220;

  const radarY = simCanvas.height - 20;

  

  // Draw radar coverage zone

  simCtx.beginPath();

  simCtx.arc(radarX, radarY, radarRadius * 0.6, Math.PI, 0); // scale radius for canvas sizing

  simCtx.fillStyle = 'rgba(22, 163, 74, 0.06)';

  simCtx.fill();

  simCtx.strokeStyle = 'rgba(22, 163, 74, 0.3)';

  simCtx.lineWidth = 1.5;

  simCtx.stroke();

  

  // Radar post

  simCtx.fillStyle = 'var(--accent)';

  simCtx.fillRect(radarX - 4, radarY - 10, 8, 10);

  

  // Draw Launch Platform

  simCtx.fillStyle = '#64748b';

  simCtx.fillRect(15, simCanvas.height - 30, 20, 10);



  // Draw vector pointer line

  const radians = (angle * Math.PI) / 180;

  const ptrLen = 35;

  simCtx.beginPath();

  simCtx.moveTo(25, simCanvas.height - 30);

  simCtx.lineTo(25 + Math.cos(radians) * ptrLen, simCanvas.height - 30 - Math.sin(radians) * ptrLen);

  simCtx.strokeStyle = 'var(--warning)';

  simCtx.lineWidth = 2;

  simCtx.stroke();



  // Draw trajectory trace

  if (simPath.length > 1) {

    simCtx.beginPath();

    simCtx.moveTo(simPath[0].x, simPath[0].y);

    for (let i = 1; i < simPath.length; i++) {

      simCtx.lineTo(simPath[i].x, simPath[i].y);

    }

    simCtx.strokeStyle = 'rgba(251, 191, 36, 0.5)';

    simCtx.lineWidth = 1.5;

    simCtx.stroke();

  }



  // Draw Missile

  if (isMissileFlying) {

    simCtx.beginPath();

    simCtx.arc(missilePos.x, missilePos.y, 4, 0, Math.PI * 2);

    simCtx.fillStyle = 'var(--danger)';

    simCtx.fill();

    simCtx.shadowColor = 'var(--danger)';

    simCtx.shadowBlur = 8;

    

    // Check if missile is in radar coverage dome

    const distToRadar = Math.hypot(missilePos.x - radarX, missilePos.y - radarY);

    if (distToRadar < (radarRadius * 0.6)) {

      // Draw radar sweep beam intercepting the missile

      simCtx.beginPath();

      simCtx.moveTo(radarX, radarY);

      simCtx.lineTo(missilePos.x, missilePos.y);

      simCtx.strokeStyle = 'rgba(239, 68, 68, 0.4)';

      simCtx.lineWidth = 1.5;

      simCtx.stroke();

      

      document.getElementById('sim-status-label').innerText = "RADAR INTERCEPT ACTIVE";

      document.getElementById('sim-status-label').style.color = "var(--danger)";

    } else {

      document.getElementById('sim-status-label').innerText = "FLIGHT IN PROGRESS";

      document.getElementById('sim-status-label').style.color = "var(--warning)";

    }

    simCtx.shadowBlur = 0; // reset

  }

}



// Cockpit Audio HUD & Verbal Speech Alerts

let audioContext = null;

let cockpitOsc = null;

let cockpitGain = null;



function toggleAudioHud(active) {

  if (active) {

    try {

      audioContext = new (window.AudioContext || window.webkitAudioContext)();

      

      // Low cockpit engine rumble/drone

      cockpitOsc = audioContext.createOscillator();

      cockpitOsc.type = 'triangle';

      cockpitOsc.frequency.setValueAtTime(55, audioContext.currentTime); // 55Hz G1 rumble

      

      cockpitGain = audioContext.createGain();

      cockpitGain.gain.setValueAtTime(0.04, audioContext.currentTime); // low background volume

      

      cockpitOsc.connect(cockpitGain);

      cockpitGain.connect(audioContext.destination);

      cockpitOsc.start();

      

      announceVerbalHUD("Cockpit Audio HUD initialized. Tactical systems online.");

    } catch (e) {

      console.warn("AudioContext failed", e);

    }

  } else {

    // Terminate audio nodes

    if (cockpitOsc) {

      try { cockpitOsc.stop(); } catch(e) {}

      cockpitOsc.disconnect();

    }

    if (audioContext) {

      audioContext.close();

    }

    audioContext = null;

  }

}



function announceVerbalHUD(text) {

  if ('speechSynthesis' in window) {

    const utterance = new SpeechSynthesisUtterance(text);

    utterance.volume = 0.85;

    utterance.rate = 1.05;

    // Find an English male/robotic voice if available

    const voices = window.speechSynthesis.getVoices();

    const targetVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Natural')));

    if (targetVoice) utterance.voice = targetVoice;

    

    window.speechSynthesis.speak(utterance);

  }

}



// Intercept timer updates in app.js and speak alarms

setInterval(() => {

  const activeOverlay = document.getElementById('cbt-player-overlay');

  const toggle = document.getElementById('cbt-audio-hud-toggle');

  if (activeOverlay && activeOverlay.style.display !== 'none' && toggle && toggle.checked) {

    const timerText = document.getElementById('cbt-active-timer').innerText;

    // Check for remaining time thresholds

    if (timerText === "00:05:00") {

      announceVerbalHUD("Warning Cadet. Five minutes remaining to complete mission parameters.");

      triggerBeepAlert(880, 0.4);

    } else if (timerText === "00:01:00") {

      announceVerbalHUD("Alert: Critical warning. One minute remaining. Wrap up all calculations.");

      triggerBeepAlert(1200, 0.8);

    }

  }

}, 1000);



function triggerBeepAlert(freq, duration) {

  if (!audioContext) return;

  const osc = audioContext.createOscillator();

  const gain = audioContext.createGain();

  osc.frequency.value = freq;

  gain.gain.setValueAtTime(0.1, audioContext.currentTime);

  osc.connect(gain);

  gain.connect(audioContext.destination);

  osc.start();

  setTimeout(() => {

    osc.stop();

  }, duration * 1000);

}



// Export functions to global scope



window.toggleAudioHud = toggleAudioHud;



// Weekly Study Planner Logic

function initWeeklyPlanner() {

  const defaultPlan = {

    "Monday": { subject: "Mathematics", topic: "Trigonometric Identities", completed: false },

    "Tuesday": { subject: "English", topic: "Parts of Speech", completed: false },

    "Wednesday": { subject: "Polity", topic: "Fundamental Rights", completed: false },

    "Thursday": { subject: "History", topic: "Indus Valley Civilization", completed: false },

    "Friday": { subject: "Geography", topic: "Earth & Atmosphere", completed: false },

    "Saturday": { subject: "Science", topic: "Newton's Laws of Motion", completed: false },

    "Sunday": { subject: "CBT Mock Exam", topic: "Full Length NDA/CDS Mock", completed: false }

  };

  

  let plan = localStorage.getItem("tac-weekly-plan");

  if (!plan) {

    localStorage.setItem("tac-weekly-plan", JSON.stringify(defaultPlan));

  }

  renderWeeklyPlanner();

}



function renderWeeklyPlanner() {

  const container = document.getElementById("weekly-planner-container");

  if (!container) return;

  

  let plan = JSON.parse(localStorage.getItem("tac-weekly-plan"));

  if (!plan) return;

  

  container.innerHTML = "";

  

  const daysOrder = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  

  daysOrder.forEach(day => {

    const dayData = plan[day];

    const card = document.createElement("div");

    card.style.background = "rgba(255, 255, 255, 0.03)";

    card.style.border = dayData.completed ? "1px solid rgba(34, 197, 94, 0.3)" : "1px solid rgba(255, 255, 255, 0.05)";

    card.style.borderRadius = "8px";

    card.style.padding = "12px";

    card.style.cursor = "pointer";

    card.style.display = "flex";

    card.style.flexDirection = "column";

    card.style.justifyContent = "space-between";

    card.style.transition = "all 0.2s ease";

    card.style.minHeight = "110px";

    card.style.position = "relative";

    card.style.overflow = "hidden";

    

    // Hover effects

    card.addEventListener("mouseenter", () => {

      card.style.background = "rgba(255, 255, 255, 0.06)";

      card.style.border = "1px solid var(--accent)";

    });

    card.addEventListener("mouseleave", () => {

      card.style.background = "rgba(255, 255, 255, 0.03)";

      card.style.border = dayData.completed ? "1px solid rgba(34, 197, 94, 0.3)" : "1px solid rgba(255, 255, 255, 0.05)";

    });

    

    // Content

    card.innerHTML = `

      <div>

        <div style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--accent); font-weight: 700; margin-bottom: 6px; text-transform: uppercase;">${day}</div>

        <div style="font-weight: 600; font-size: 0.85rem; color: var(--text-primary); margin-bottom: 2px;">${dayData.subject}</div>

        <div style="font-size: 0.75rem; color: var(--text-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 120px;" title="${dayData.topic}">${dayData.topic}</div>

      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:12px; gap:8px;">

        <span style="font-size:0.65rem; color:${dayData.completed ? '#4ade80' : 'var(--text-muted)'}; font-family:var(--font-mono); font-weight:700;">

          ${dayData.completed ? 'SUCCESS' : 'PENDING'}

        </span>

        <input type="checkbox" ${dayData.completed ? 'checked' : ''} onclick="event.stopPropagation(); toggleDayPlan('${day}')" style="cursor:pointer; width:14px; height:14px; accent-color:var(--accent);">

      </div>

    `;

    

    // Click to edit

    card.addEventListener("click", () => {

      editDayPlan(day);

    });

    

    container.appendChild(card);

  });

}



window.requestStrategyBrief = async function() {

  const container = document.getElementById("weekly-planner-container");

  if (!container) return;



  const btn = document.getElementById("btn-req-strategy");

  if (btn) {

    btn.disabled = true;

    btn.innerHTML = `<div class="cbt-spinner" style="width:12px;height:12px;border-width:2px;display:inline-block;vertical-align:middle;margin-right:4px;"></div> Analyzing...`;

  }



  // Get weak topics

  let weakAreas = [];

  if (STATE.weaknessStats) {

    weakAreas = Object.entries(STATE.weaknessStats)

      .sort((a, b) => b[1] - a[1])

      .slice(0, 5)

      .map(entry => entry[0]);

  }



  const promptText = `You are Dronacharya AI, a strict military strategist.

Generate a 7-day study plan (Monday to Sunday) for an NDA/CDS cadet.

Their current weak areas (topics they failed in CBT Mocks) are: ${weakAreas.length > 0 ? weakAreas.join(', ') : 'None yet. Assume standard syllabus.'}



You MUST return ONLY a raw JSON object with this exact structure, containing NO markdown formatting, NO backticks, and NO other text:

{

  "Monday": { "subject": "Subject Name", "topic": "Specific Topic", "completed": false },

  "Tuesday": { "subject": "Subject Name", "topic": "Specific Topic", "completed": false },

  "Wednesday": { "subject": "Subject Name", "topic": "Specific Topic", "completed": false },

  "Thursday": { "subject": "Subject Name", "topic": "Specific Topic", "completed": false },

  "Friday": { "subject": "Subject Name", "topic": "Specific Topic", "completed": false },

  "Saturday": { "subject": "Subject Name", "topic": "Specific Topic", "completed": false },

  "Sunday": { "subject": "Subject Name", "topic": "Specific Topic", "completed": false }

}

Make sure to weave their weak areas into the plan.`;



  try {

    const response = await fetch('/api/gemini', {

      method: 'POST',

      headers: { 'Content-Type': 'application/json' },

      body: JSON.stringify({ prompt: promptText, model: 'gemini-2.5-flash', contents: [{ parts: [{ text: promptText }] }] })

    });



    if (!response.ok) throw new Error("API Error");

    const data = await response.json();

    let jsonStr = data.candidates?.[0]?.content?.parts?.[0]?.text || data.text || "";

    

    // Clean up potential markdown formatting in response

    jsonStr = jsonStr.replace(/\`\`\`json/g, "").replace(/\`\`\`/g, "").trim();

    

    const newPlan = JSON.parse(jsonStr);

    localStorage.setItem("tac-weekly-plan", JSON.stringify(newPlan));

    

  } catch (err) {

    console.error("Failed to generate strategy brief", err);

    alert("Dronacharya AI could not generate the strategy at this time.");

  } finally {

    if (btn) {

      btn.disabled = false;

      btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" style="display:inline; vertical-align:middle; margin-right:4px;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg> AI Strategy Brief`;

    }

    renderWeeklyPlanner();

  }

};



function toggleDayPlan(day) {

  let plan = JSON.parse(localStorage.getItem("tac-weekly-plan"));

  if (plan && plan[day]) {

    plan[day].completed = !plan[day].completed;

    localStorage.setItem("tac-weekly-plan", JSON.stringify(plan));

    renderWeeklyPlanner();

    

    // Add XP reward for completing study plans!

    if (plan[day].completed) {

      if (typeof STATE !== 'undefined' && STATE.userProfile) {

        STATE.userProfile.xp += 100;

        localStorage.setItem('tac-revise-state', JSON.stringify(STATE));

        initUserProfile();

      }

    }

  }

}



function editDayPlan(day) {

  let plan = JSON.parse(localStorage.getItem("tac-weekly-plan"));

  if (!plan || !plan[day]) return;

  

  const currentSubject = plan[day].subject;

  const currentTopic = plan[day].topic;

  

  const newSubject = prompt(`[MISSION RE-ASSIGNMENT] Enter Subject for ${day}:`, currentSubject);

  if (newSubject === null) return; // cancelled

  

  const newTopic = prompt(`[MISSION RE-ASSIGNMENT] Enter Topic/Target details:`, currentTopic);

  if (newTopic === null) return; // cancelled

  

  plan[day].subject = newSubject || "Rest Day";

  plan[day].topic = newTopic || "No target assigned";

  plan[day].completed = false; // Reset completed status on edit

  

  localStorage.setItem("tac-weekly-plan", JSON.stringify(plan));

  renderWeeklyPlanner();

}



window.initWeeklyPlanner = initWeeklyPlanner;

window.renderWeeklyPlanner = renderWeeklyPlanner;

window.toggleDayPlan = toggleDayPlan;

window.editDayPlan = editDayPlan;



window.renderSyllabusMasteryHeatmap = function() {

  const container = document.getElementById("dashboard-mastery-heatmap");

  if (!container) return;

  if (typeof NOTES_DATABASE === 'undefined') return;

  

  let html = "";

  for (const [subjectId, subject] of Object.entries(NOTES_DATABASE)) {

    let total = 0;

    let completed = 0;

    if (subject && subject.chapters) {

      subject.chapters.forEach(c => {

        if (c.topics) {

          c.topics.forEach(t => {

            total++;

            if (STATE.syllabusProgress && STATE.syllabusProgress[t.id] === 'completed') {

              completed++;

            }

          });

        }

      });

    }

    

    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

    let color = "#ef4444"; // Red

    if (pct >= 80) color = "#22c55e"; // Green

    else if (pct >= 40) color = "#eab308"; // Yellow

    else if (pct > 0) color = "#f97316"; // Orange

    

    const displayName = subject.title || subjectId.charAt(0).toUpperCase() + subjectId.slice(1);

    

    html += `

      <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border); padding: 10px; border-radius: 6px; text-align: center; display: flex; flex-direction: column; justify-content: space-between; align-items: center; min-height: 80px;">

        <span style="font-size: 0.72rem; color: var(--text-secondary); font-weight: 600; text-transform: uppercase; margin-bottom: 6px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; width: 100%;" title="${displayName}">${displayName}</span>

        <div style="width: 100%; height: 6px; background: rgba(255,255,255,0.08); border-radius: 3px; overflow: hidden; margin-bottom: 8px;">

          <div style="width: ${pct}%; height: 100%; background: ${color}; transition: width 0.3s ease;"></div>

        </div>

        <span style="font-family: var(--font-mono); font-size: 0.82rem; font-weight: bold; color: ${color};">${pct}%</span>

      </div>

    `;

  }

  

  container.innerHTML = html;

};



window.generateCustomTargets = async function() {

  const hours = document.getElementById("target-hours-input").value;

  const subjectId = document.getElementById("target-subject-select").value;

  const output = document.getElementById("custom-targets-output");

  

  if (!output) return;

  output.style.display = "block";

  output.innerHTML = `

    <div style="text-align: center;">

      <div class="cbt-spinner" style="border-color: var(--accent); border-top-color: transparent; width: 30px; height: 30px; border-width: 3px; margin: 0 auto 12px;"></div>

      <p style="color: var(--accent); font-family: var(--font-logo); font-size: 0.85rem; font-weight: 600;">FORMULATING REVISION BLUEPRINT...</p>

    </div>

  `;

  

  // Collect subject specific info

  const subject = NOTES_DATABASE[subjectId];

  let topicsList = [];

  if (subject && subject.chapters) {

    subject.chapters.forEach(c => {

      if (c.topics) {

        c.topics.forEach(t => {

          const status = (STATE.syllabusProgress && STATE.syllabusProgress[t.id]) || "uncompleted";

          topicsList.push(`- ${t.title} (${status})`);

        });

      }

    });

  }

  

  const prompt = `You are a high-ranking Indian military strategist and academic advisor.

The cadet wants to revise the subject "${subjectId.toUpperCase()}" during a ${hours}-hour study block.



Below is their current syllabus progress for this subject:

${topicsList.join('\n')}



Develop an hourly, high-yield tactical revision blueprint for this ${hours}-hour study block. 

Break down the allocation of time (e.g., 0-60 mins, 60-120 mins) and match them with specific topics, prioritizing their uncompleted topics. 

For each block, provide:

1. Revision objective

2. High-yield terms or formulas to focus on (wrap key terms in Wikipedia brackets, e.g. [[Fundamental Rights]] or [[Matrices]])

3. Strategic tip for memory retention



Format with clean, bold headings and simple HTML line breaks. Do NOT use any emojis, icons, or pictorial characters. Keep the tone strictly professional, inspiring, and military-oriented.`;



  try {

    const response = await fetch('/api/gemini', {

      method: "POST",

      headers: { "Content-Type": "application/json" },

      body: JSON.stringify({

        model: "gemini-2.5-flash",

        contents: [{ parts: [{ text: prompt }] }],

        generationConfig: { temperature: 0.2 }

      })

    });

    

    if (response.ok) {

      const data = await response.json();

      if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts[0]) {

        let text = data.candidates[0].content.parts[0].text;

        let formattedText = text

          .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')

          .replace(/\*(.*?)\*/g, '<em>$1</em>')

          .replace(/`([^`\n]+)`/g, '<code style="background-color:rgba(255,255,255,0.05); padding:2px 4px; border-radius:4px;">$1</code>')

          .replace(/^#{1,3} (.+)$/gm, '<h4 style="color:var(--accent); margin:12px 0 6px;">$1</h4>')

          .replace(/\n/g, '<br/>');

        

        output.innerHTML = `

          <h3 style="color: var(--accent); font-family: var(--font-logo); font-size: 1rem; border-bottom: 1px solid var(--border); padding-bottom: 8px; margin-bottom: 12px;">[ TACTICAL STUDY TARGET PLAN ]</h3>

          <div style="line-height: 1.7; font-size: 0.9rem; color: var(--text-primary);">${parseWikiLinks(formattedText)}</div>

        `;

        return;

      }

    }

    throw new Error("API call failed");

  } catch(e) {

    console.error(e);

    output.innerHTML = `<p style="color: var(--danger);">Failed to formulate blueprint. Check server status and try again.</p>`;

  }

};



// Decorate the updateDashboardMetrics global function to automatically render the new Mastery Heatmap

if (typeof window.updateDashboardMetrics === 'function') {

  const originalUpdateMetrics = window.updateDashboardMetrics;

  window.updateDashboardMetrics = function() {

    originalUpdateMetrics();

    if (typeof renderSyllabusMasteryHeatmap === 'function') {

      renderSyllabusMasteryHeatmap();

    }

  };

} else {

  // Fallback wrapper if loaded out-of-order

  document.addEventListener("DOMContentLoaded", () => {

    const originalUpdateMetrics = window.updateDashboardMetrics;

    if (typeof originalUpdateMetrics === 'function') {

      window.updateDashboardMetrics = function() {

        originalUpdateMetrics();

        if (typeof renderSyllabusMasteryHeatmap === 'function') {

          renderSyllabusMasteryHeatmap();

        }

      };

    }

  });

}









// 4. SYLLABUS DATA FOR SYLLABUS TRACKER

// ==========================================

const SYLLABUS_DATABASE = [

  {

    exam: "NDA",

    subject: "Mathematics",

    topics: [

      { id: "syl-trig", name: "Trigonometric Identities & Equations" },

      { id: "syl-limits", name: "Limits, Continuity & Differentiability" },

      { id: "syl-integration", name: "Definite and Indefinite Integrals" },

      { id: "syl-matrices", name: "Matrices and Determinants" },

      { id: "syl-probability", name: "Probability & Statistics" }

    ]

  },

  {

    exam: "CDS",

    subject: "General Knowledge",

    topics: [

      { id: "syl-fr", name: "Fundamental Rights & Duties" },

      { id: "syl-parliament", name: "President, Parliament & State Legislature" },

      { id: "dpsp", name: "DPSP & Fundamental Duties" },

      { id: "ancient-india", name: "Ancient Indian History" },

      { id: "medieval-india", name: "Medieval Indian History" },

      { id: "syl-history", name: "Indian National Movement (1885 - 1947)" },

      { id: "syl-geog", name: "Indian Geography (Rivers, Passes & Soils)" },

      { id: "earth-atmosphere", name: "Earth Structure & Atmosphere" },

      { id: "econ-concepts", name: "Core Economic Concepts & Sectors" },

      { id: "rbi-monetary-policy", name: "RBI & Monetary Policy Tools" },

      { id: "reflection-refraction", name: "Physics: Optics & Light" },

      { id: "newtons-laws", name: "Physics: Mechanics & Motion" },

      { id: "syl-exercises", name: "Physics: Work, Energy & Gravity" },

      { id: "physics-sound", name: "Physics: Sound Waves & Acoustics" },

      { id: "physics-em-waves", name: "Physics: Electromagnetic Waves & Spectrum" },

      { id: "acids-bases", name: "Chemistry: Acids, Bases & Salts" },

      { id: "syl-numerical", name: "Chemistry: Chemical Bonding & Periodic Table" },

      { id: "metals-alloys", name: "Chemistry: Metals, Ores, Alloys & Metallurgy" },

      { id: "reactivity-series", name: "Chemistry: Reactivity Series & Displacement" },

      { id: "carbon-compounds", name: "Chemistry: Carbon & its Compounds" },

      { id: "chemistry-numericals", name: "Chemistry: Mole Concept & Concentration" },

      { id: "cell-structure", name: "Biology: Cell Biology & Division" },

      { id: "human-systems", name: "Biology: Vital Human Systems & Organs" },

      { id: "diseases", name: "Biology: Human Diseases & Pathogens" },

      { id: "plant-kingdom", name: "Biology: Plant Kingdom Classification" },

      { id: "animal-kingdom", name: "Biology: Animal Kingdom Classification" },

      { id: "plant-reproduction", name: "Biology: Plant Reproduction & Hormones" },

      { id: "vedic-age", name: "History: Vedic Age & Literature" },

      { id: "sangam-age", name: "History: Sangam Age & Tinais" },

      { id: "sikh-history", name: "History: Sikh History & Gurus" },

      { id: "european-arrival", name: "History: European Arrival & Expansion" },

      { id: "revolt-1857", name: "History: Revolt of 1857 & Impact" },

      { id: "acts-reforms", name: "History: Constitutional Acts & Reforms" },

      { id: "partition-independence", name: "History: Partition, Independence & Integration" },

      { id: "world-history-basics", name: "History: World History & Revolutions" },

      { id: "culture-dances-festivals", name: "Culture: Classical & Folk Dances, Paintings" },

      { id: "culture-monuments-sites", name: "Culture: Temples, Monuments & UNESCO Sites" },

      { id: "world-geography-straits-deserts", name: "Geography: Straits, Canals, Deserts & Seas" },

      { id: "mapping-borders-capitals", name: "Geography: Borders, Capitals & Strategic Mapping" },

      { id: "citizenship", name: "Polity: Citizenship Rules & CAA" },

      { id: "goverment-executives", name: "Polity: PM, CM & Governor comparison" },

      { id: "judiciary", name: "Polity: Supreme Court, High Court & Writs" },

      { id: "panchayati-raj", name: "Polity: Panchayati Raj & Municipalities" },

      { id: "governance-emergency", name: "Polity: Emergency Provisions" },

      { id: "econ-poverty-employment", name: "Economics: Poverty, Jobs & Agriculture" },

      { id: "five-year-plans", name: "Economics: Five-Year Plans & planning" },

      { id: "external-sector-institutions", name: "Economics: IMF, WTO & Balance of Payments" },

      { id: "immunity-vaccines", name: "Biology: Immunity, Lymphocytes & Vaccines" },

      { id: "biology-ecology-basics", name: "Biology: Ecology Basics & Energy Pyramids" },

      { id: "physics-heat", name: "Physics: Thermodynamics & Heat Transfer" },

      { id: "physics-electricity-magnetism", name: "Physics: Electricity, Circuits & Magnetism" },

      { id: "physics-nuclear-basics", name: "Physics: Nuclear Decay, Fission & Fusion" },

      { id: "physics-units-everyday", name: "Physics: SI Units & Everyday Phenomena" },

      { id: "chemistry-everyday-fertilisers", name: "Chemistry: Soaps, Glass, Cement & Fuels" },

      { id: "environmental-chemistry", name: "Chemistry: Environmental Chemistry & Pollution" },

      { id: "ca-science-tech-space", name: "Current Affairs: Science, Tech & Space Missions" },

      { id: "defence-organisations-weapons", name: "Military: Defence Organisations, Weapons & treaties" }

    ]

  },

  {

    exam: "AFCAT",

    subject: "General Test & Military Aptitude",

    topics: [

      { id: "syl-ranks", name: "Officer Equivalent Ranks Chart" },

      { id: "syl-commands", name: "Military Commands & Headquarters" },

      { id: "syl-exercises", name: "Joint Military Exercises & Missiles" },

      { id: "syl-verbal-reasoning", name: "Verbal Reasoning & OIR" },

      { id: "syl-nonverbal-reasoning", name: "Non-Verbal Reasoning & OIR" }

    ]

  },

  {

    exam: "AFCAT",

    subject: "Numerical Ability (Mathematics)",

    topics: [

      { id: "syl-numerical-speed", name: "Time, Speed & Distance Formulas" },

      { id: "syl-numerical-ratios", name: "Ratios, Proportions & Percentages" }

    ]

  },

  {

    exam: "NDA",

    subject: "English",

    topics: [

      { id: "parts-of-speech", name: "Grammar: Parts of Speech" },

      { id: "tenses-complete", name: "Grammar: Tenses & Consistency" },

      { id: "subject-verb-agreement", name: "Grammar: Subject-Verb Agreement" },

      { id: "voice-conversion", name: "Grammar: Active & Passive Voice" },

      { id: "narration-speech", name: "Grammar: Direct & Indirect Speech" },

      { id: "synonyms-antonyms-detailed", name: "Vocabulary: Synonyms & Antonyms" },

      { id: "one-word-substitution", name: "Vocabulary: One-Word Substitutions" },

      { id: "idioms-phrases", name: "Vocabulary: Idioms & Phrases" },

      { id: "error-detection", name: "UPSC: Spotting Errors" }

    ]

  },

  {

    exam: "CDS",

    subject: "English",

    topics: [

      { id: "parts-of-speech", name: "Grammar: Parts of Speech" },

      { id: "tenses-complete", name: "Grammar: Tenses & Consistency" },

      { id: "subject-verb-agreement", name: "Grammar: Subject-Verb Agreement" },

      { id: "sentence-structure", name: "Grammar: Sentence Structure & Parallelism" },

      { id: "voice-conversion", name: "Grammar: Active & Passive Voice" },

      { id: "narration-speech", name: "Grammar: Direct & Indirect Speech" },

      { id: "modifiers", name: "Grammar: Misplaced & Dangling Modifiers" },

      { id: "punctuation-basics", name: "Grammar: Punctuation Basics" },

      { id: "transformation-sentences", name: "Grammar: Transformation of Sentences" },

      { id: "synonyms-antonyms-detailed", name: "Vocabulary: Synonyms & Antonyms" },

      { id: "one-word-substitution", name: "Vocabulary: One-Word Substitutions" },

      { id: "idioms-phrases", name: "Vocabulary: Idioms & Phrases" },

      { id: "phrasal-verbs", name: "Vocabulary: Phrasal Verbs" },

      { id: "reading-comprehension", name: "Vocabulary: Reading Comprehension" },

      { id: "error-detection", name: "UPSC: Spotting Errors" },

      { id: "sentence-improvement", name: "UPSC: Sentence Improvement" },

      { id: "ordering-rearrangement", name: "UPSC: Ordering of Words & Sentences" },

      { id: "fill-blanks-cloze", name: "UPSC: Fill in the Blanks & Cloze Test" }

    ]

  },

  {

    exam: "AFCAT",

    subject: "Verbal Ability in English",

    topics: [

      { id: "parts-of-speech", name: "Grammar: Parts of Speech" },

      { id: "tenses-complete", name: "Grammar: Tenses & Consistency" },

      { id: "subject-verb-agreement", name: "Grammar: Subject-Verb Agreement" },

      { id: "voice-conversion", name: "Grammar: Active & Passive Voice" },

      { id: "narration-speech", name: "Grammar: Direct & Indirect Speech" },

      { id: "synonyms-antonyms-detailed", name: "Vocabulary: Synonyms & Antonyms" },

      { id: "one-word-substitution", name: "Vocabulary: One-Word Substitutions" },

      { id: "idioms-phrases", name: "Vocabulary: Idioms & Phrases" },

      { id: "phrasal-verbs", name: "Vocabulary: Phrasal Verbs" },

      { id: "error-detection", name: "Grammar: Spotting Errors" }

    ]

  }

];



// ==========================================

// 5. AI GENERATOR DATA TEMPLATES

// ==========================================

const AI_TOPIC_TEMPLATES = {

  "matrices": {

    topic: "Matrices and Determinants",

    questions: [

      {

        question: "If A is a square matrix of order 3 and |A| = 5, what is the value of |2A|?",

        options: ["10", "40", "20", "80"],

        correct: 1,

        explanation: "For a matrix A of order n, the property is |kA| = kⁿ|A|. Here, n = 3, k = 2, and |A| = 5. So, |2A| = 2³ * 5 = 8 * 5 = 40. Option B is correct."

      },

      {

        question: "If A and B are symmetric matrices of same order, then AB - BA is always a:",

        options: ["Symmetric matrix", "Skew-symmetric matrix", "Identity matrix", "Zero matrix"],

        correct: 1,

        explanation: "Let X = AB - BA. Take transpose: Xᵀ = (AB - BA)ᵀ = (AB)ᵀ - (BA)ᵀ = BᵀAᵀ - AᵀBᵀ. Since A and B are symmetric, Aᵀ = A and Bᵀ = B. So Xᵀ = BA - AB = -(AB - BA) = -X. Since Xᵀ = -X, the matrix is skew-symmetric. Option B is correct."

      },

      {

        question: "If the determinant of matrix [[x, 2], [3, x]] is 10, what are the possible values of x?",

        options: ["±4", "±2", "±16", "0"],

        correct: 0,

        explanation: "Det = (x * x) - (2 * 3) = x² - 6. Set this to 10: x² - 6 = 10 => x² = 16 => x = ±4. Option A is correct."

      }

    ]

  },

  "fundamental-rights": {

    topic: "Fundamental Rights (Polity)",

    questions: [

      {

        question: "Which Fundamental Right cannot be suspended even during a National Emergency declared under Article 352?",

        options: ["Article 19", "Articles 20 and 21", "Articles 14 and 19", "Article 21 and 22"],

        correct: 1,

        explanation: "By the 44th Amendment Act, the right to protection in respect of conviction for offences (Article 20) and the right to life and personal liberty (Article 21) cannot be suspended during emergency. Option B is correct."

      },

      {

        question: "Which Writ is issued by a court to command a public official to perform a duty they have failed or refused to do?",

        options: ["Habeas Corpus", "Mandamus", "Certiorari", "Quo Warranto"],

        correct: 1,

        explanation: "Mandamus literally means 'We Command'. It is issued to a public authority to perform legal duties which they have failed/refused to do. Option B is correct."

      }

    ]

  },

  "optics": {

    topic: "Lenses & Reflection (Physics)",

    questions: [

      {

        question: "A concave mirror produces a real image of size 3 times that of the object. If the object is placed 10 cm from the mirror, where is the image formed?",

        options: ["-30 cm", "-10 cm", "+30 cm", "+10 cm"],

        correct: 0,

        explanation: "Magnification m = -v/u. Since the image is real, m = -3. The object distance u = -10 cm. So, -3 = -v / (-10) => v = -30 cm. The negative sign implies the image is formed in front of the mirror. Option A is correct."

      },

      {

        question: "What is the refractive index of a medium if the speed of light in it is 2 * 10⁸ m/s? (Speed of light in vacuum c = 3 * 10⁸ m/s)",

        options: ["1.5", "1.2", "2.0", "1.33"],

        correct: 0,

        explanation: "Refractive index n = c / v. n = (3 * 10⁸) / (2 * 10⁸) = 1.5. Option A is correct."

      }

    ]

  },

  "commands": {

    topic: "Military Commands & Headquarters",

    questions: [

      {

        question: "Where is the headquarters of the Eastern Command of the Indian Navy located?",

        options: ["Chennai", "Kochi", "Visakhapatnam", "Kolkata"],

        correct: 2,

        explanation: "The Eastern Naval Command is headquartered in Visakhapatnam, Andhra Pradesh. The Western is in Mumbai, and Southern in Kochi. Option C is correct."

      },

      {

        question: "The Maintenance Command of the Indian Air Force is located at:",

        options: ["Bengaluru", "New Delhi", "Nagpur", "Shillong"],

        correct: 2,

        explanation: "The Maintenance Command of the Indian Air Force has its headquarters in Nagpur, Maharashtra. Option C is correct."

      }

    ]

  },

  "schedules-constitution": {

    topic: "Schedules of the Constitution",

    questions: [

      {

        question: "Which amendment added the Ninth Schedule to the Constitution of India?",

        options: ["First Amendment, 1951", "Forty-Second Amendment, 1976", "Forty-Fourth Amendment, 1978", "Seventh Amendment, 1956"],

        correct: 0,

        explanation: "The Ninth Schedule was added by the 1st Constitutional Amendment in 1951 to protect land reform laws from judicial review. Option A is correct."

      },

      {

        question: "The provision for the administration of scheduled tribes in the states of Assam, Meghalaya, Tripura, and Mizoram is contained in which Schedule?",

        options: ["Fifth Schedule", "Sixth Schedule", "Seventh Schedule", "Eighth Schedule"],

        correct: 1,

        explanation: "The Sixth Schedule specifically addresses administrative provisions for tribal areas in Assam, Meghalaya, Tripura, and Mizoram. Option B is correct."

      }

    ]

  },

  "newton-laws": {

    topic: "Newton's Laws of Motion (Physics)",

    questions: [

      {

        question: "The working principle of a rocket propulsion system is based on which law of Newton?",

        options: ["First Law", "Second Law", "Third Law", "Law of Gravitation"],

        correct: 2,

        explanation: "Rocket propulsion is based on Newton's Third Law (Action & Reaction). The escaping exhaust gases exert an equal and opposite upward thrust on the rocket body. Option C is correct."

      },

      {

        question: "The coefficient of static friction is always:",

        options: ["Less than coefficient of kinetic friction", "Greater than coefficient of kinetic friction", "Equal to coefficient of kinetic friction", "Zero"],

        correct: 1,

        explanation: "Static friction is generally higher than kinetic friction because surfaces interlock more deeply when stationary. Therefore, μs > μk. Option B is correct."

      }

    ]

  },

  "joint-exercises": {

    topic: "Joint Military Exercises",

    questions: [

      {

        question: "Bilateral military exercise 'Surya Kiran' is conducted between India and which of the following nations?",

        options: ["Bangladesh", "Sri Lanka", "Nepal", "Bhutan"],

        correct: 2,

        explanation: "Exercise Surya Kiran is a bilateral infantry exercise between the Indian Army and the Nepalese Army. Option C is correct."

      },

      {

        question: "Which of the following is a joint tri-service exercise of India with Russia?",

        options: ["Exercise Indra", "Exercise Vajra Prahar", "Exercise Hand-in-Hand", "Exercise Shakti"],

        correct: 0,

        explanation: "Exercise Indra is a joint tri-services military exercise conducted between India and Russia. Option A is correct."

      }

    ]

  },

  "acids-bases": {

    topic: "Acids, Bases & Salts (Chemistry)",

    questions: [

      {

        question: "Which chemical compound is known as Plaster of Paris?",

        options: ["CaSO₄ · 2H₂O", "CaSO₄ · 0.5H₂O", "Na₂CO₃ · 10H₂O", "NaHCO₃"],

        correct: 1,

        explanation: "Plaster of Paris is Calcium Sulphate Hemihydrate (CaSO₄ · 0.5H₂O). Gypsum is CaSO₄ · 2H₂O. Option B is correct."

      },

      {

        question: "What color is phenolphthalein indicator in a basic/alkaline solution?",

        options: ["Colorless", "Deep Pink/Red", "Yellow", "Blue"],

        correct: 1,

        explanation: "Phenolphthalein turns deep pink in basic solutions (pH > 8.2) and remains completely colorless in acidic and neutral solutions. Option B is correct."

      }

    ]

  },

  "history-movement": {

    topic: "Indian National Movement",

    questions: [

      {

        question: "Which session of the Indian National Congress passed the famous 'Purna Swaraj' (Complete Independence) resolution?",

        options: ["Surat Session, 1907", "Lucknow Session, 1916", "Lahore Session, 1929", "Karachi Session, 1931"],

        correct: 2,

        explanation: "The Purna Swaraj declaration was promulgated by the Indian National Congress at the Lahore Session in December 1929, presided over by Jawaharlal Nehru. Option C is correct."

      },

      {

        question: "In which year did Mahatma Gandhi lead the Dandi March (Salt Satyagraha)?",

        options: ["1919", "1922", "1930", "1942"],

        correct: 2,

        explanation: "The Dandi March started from Sabarmati Ashram on March 12, 1930, and concluded at Dandi on April 6, 1930, marking the launch of the Civil Disobedience Movement. Option C is correct."

      },

      {

        question: "Who was the Governor-General of India during the Partition of Bengal in 1905?",

        options: ["Lord Ripon", "Lord Curzon", "Lord Chelmsford", "Lord Irwin"],

        correct: 1,

        explanation: "Lord Curzon was the Governor-General (Viceroy) who announced the Partition of Bengal in 1905, which triggered the Swadeshi and Boycott Movement. Option B is correct."

      }

    ]

  },

  "indian-monsoon": {

    topic: "Monsoon & Soils of India",

    questions: [

      {

        question: "Which winds are responsible for winter rainfall on the Coromandel Coast (Tamil Nadu) of India?",

        options: ["South-West Monsoon", "Western Disturbances", "North-East Monsoon (Retreating Monsoon)", "Local Land Breezes"],

        correct: 2,

        explanation: "The North-East Monsoon (retreating monsoon) picks up moisture over the Bay of Bengal and brings rainfall to the Coromandel coast (Tamil Nadu) during October-December. Option C is correct."

      },

      {

        question: "Which type of soil in India is self-ploughing in character and develops deep cracks when dry?",

        options: ["Alluvial Soil", "Laterite Soil", "Black Soil (Regur)", "Red Soil"],

        correct: 2,

        explanation: "Black soil (also called Regur or Black Cotton soil) is highly argillaceous (clayey) and expands when wet, contracting when dry to form deep cracks, which aids in self-aeration (self-ploughing). Option C is correct."

      },

      {

        question: "Through which of the following mountain passes does the River Sutlej enter India from Tibet?",

        options: ["Zoji La", "Shipki La", "Nathu La", "Lipulekh"],

        correct: 1,

        explanation: "The Sutlej River enters India from Tibet through the Shipki La pass in Himachal Pradesh. Option B is correct."

      }

    ]

  },

  "rbi-monetary": {

    topic: "RBI & Monetary Policy",

    questions: [

      {

        question: "What is the interest rate at which the RBI lends short-term money to commercial banks against government securities?",

        options: ["Reverse Repo Rate", "Repo Rate", "Bank Rate", "Statutory Liquidity Rate (SLR)"],

        correct: 1,

        explanation: "Repo Rate (Repurchase Option Rate) is the rate at which the RBI lends money to commercial banks for short terms. Option B is correct."

      },

      {

        question: "Which of the following is classified as an indirect tax in India?",

        options: ["Corporate Income Tax", "Wealth Tax", "Goods and Services Tax (GST)", "Personal Income Tax"],

        correct: 2,

        explanation: "GST is a comprehensive, multi-stage, destination-based indirect tax in India, whereas income taxes are direct taxes. Option C is correct."

      },

      {

        question: "The Harrod-Domar model formed the basis of which Five Year Plan of India?",

        options: ["First Five Year Plan", "Second Five Year Plan", "Third Five Year Plan", "Fourth Five Year Plan"],

        correct: 0,

        explanation: "The First Five Year Plan (1951-1956) was based on the Harrod-Domar model and focused heavily on agriculture. The Second was based on the Mahalanobis model. Option A is correct."

      }

    ]

  },

  "biology": {

    topic: "Cell Biology & Human Physiology",

    questions: [

      {

        question: "Which of the following cell organelles is known as the 'Suicide Bag' of the cell?",

        options: ["Ribosome", "Mitochondria", "Lysosome", "Golgi Apparatus"],

        correct: 2,

        explanation: "Lysosomes contain highly active hydrolytic enzymes. Under cellular stress or damage, these lysosomes may burst, digesting the cell itself. Hence they are called 'Suicide Bags'. Option C is correct."

      },

      {

        question: "Which blood group is considered the 'Universal Donor' because it lacks A, B, and Rh antigens on the RBC surface?",

        options: ["AB Positive", "O Positive", "AB Negative", "O Negative"],

        correct: 3,

        explanation: "O-negative blood lacks A, B, and Rh antigens. Therefore, it does not trigger an immune reaction in any recipient, making it the universal donor. Option D is correct."

      },

      {

        question: "Insulin, which regulates blood glucose levels, is secreted by which cells of the pancreas?",

        options: ["Alpha cells", "Beta cells", "Delta cells", "F cells"],

        correct: 1,

        explanation: "Beta cells of the Islets of Langerhans in the pancreas secrete insulin to lower blood sugar. Alpha cells secrete glucagon to raise it. Option B is correct."

      }

    ]

  }

};



// ==========================================

// 6. GLOBAL STATE MANAGEMENT & LOCALSTORAGE MOVED TO js/state_manager.js

// ==========================================



// ==========================================

// 7. ADVANCED MATH SOLVER LOGIC

// ==========================================

async function solveAdvancedMath() {

  const inputEl = document.getElementById("advanced-solver-input");

  const btnEl = document.getElementById("advanced-solver-btn");

  const resultContainer = document.getElementById("advanced-solver-result-container");

  const resultEl = document.getElementById("advanced-solver-result");



  const questionText = inputEl.value.trim();

  if (!questionText) {

    alert("Please paste a math question first!");

    return;

  }



  // Set loading state

  btnEl.innerHTML = `<span class="spinner" style="width: 20px; height: 20px; border: 2px solid rgba(255,255,255,0.3); border-radius: 50%; border-top-color: #fff; animation: spin 1s ease-in-out infinite;"></span> Searching & Solving...`;

  btnEl.disabled = true;

  resultContainer.style.display = "none";

  resultEl.innerHTML = "";



  try {

    const payload = {

      model: "gemini-2.5-pro",

      contents: [{ parts: [{ text: questionText }] }],

      tools: [{ googleSearch: {} }],

      systemInstruction: {

        parts: [{ 

          text: "You are an advanced mathematical solver. Your primary directive is to use Google Search to find the exact official solution to this exact question if it exists online (e.g., from platforms like Toppr, Doubtnut, Byjus, Brainly, etc.). If you find the solution online, provide it and cite the source. If you cannot find the exact question online, you must solve it mathematically step-by-step from scratch. Always format your final output beautifully in Markdown, preserving mathematical symbols."

        }]

      }

    };



    const res = await fetch('/api/gemini', {

      method: 'POST',

      headers: { 'Content-Type': 'application/json' },

      body: JSON.stringify(payload)

    });



    if (!res.ok) {

      const err = await res.json();

      throw new Error(err.error || 'Failed to fetch solution');

    }



    const data = await res.json();

    let textResult = '';

    

    if (data.candidates && data.candidates[0].content && data.candidates[0].content.parts) {

      textResult = data.candidates[0].content.parts.map(p => p.text).join('\n');

    } else {

      throw new Error("Invalid response from API");

    }



    resultEl.innerHTML = marked.parse(textResult);

    resultContainer.style.display = "block";

    

  } catch (error) {

    console.error("Advanced Solver Error:", error);

    resultEl.innerHTML = `<span style="color:var(--danger)"><strong>Error:</strong> ${error.message}</span>`;

    resultContainer.style.display = "block";

  } finally {

    // Reset button

    btnEl.innerHTML = `

      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor">

        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />

      </svg>

      Search & Solve

    `;

    btnEl.disabled = false;

  }

}



// ==========================================

// TELL ME MORE - TEXT SELECTION FEATURE

// ==========================================

document.addEventListener('DOMContentLoaded', function() {

  const tooltip = document.getElementById('tell-me-more-tooltip');

  if (!tooltip) return;



  let selectedText = "";



  function checkSelection(e) {

    // If clicking on the tooltip itself, do nothing here.

    if (e.target && e.target.id === 'tell-me-more-tooltip') return;

    

    // Disable in exam modes

    const mockExam = document.getElementById('mock-exam-section');

    const cbtExam = document.getElementById('cbt-exam-section');

    if ((mockExam && !mockExam.classList.contains('hidden')) || 

        (cbtExam && !cbtExam.classList.contains('hidden'))) {

        tooltip.style.display = 'none';

        selectedText = "";

        return;

    }

    

    setTimeout(() => {

      const selection = window.getSelection();

      const text = selection.toString().trim();

      

      if (text.length > 0) {

        selectedText = text;

        const range = selection.getRangeAt(0);

        const rect = range.getBoundingClientRect();

        

        // Use fixed positioning so scrolling doesn't detach the tooltip

        tooltip.style.left = (rect.left + (rect.width / 2)) + 'px';

        tooltip.style.top = (rect.top) + 'px';

        tooltip.style.display = 'block';

      } else {

        selectedText = "";

        tooltip.style.display = 'none';

      }

    }, 10);

  }



  document.addEventListener('mouseup', checkSelection);

  document.addEventListener('touchend', checkSelection);

  document.addEventListener('keyup', (e) => {

    if (e.key === 'Escape') tooltip.style.display = 'none';

  });



  window.addEventListener('scroll', () => {

    if (tooltip.style.display === 'block') {

      tooltip.style.display = 'none';

      window.getSelection().removeAllRanges();

      selectedText = "";

    }

  }, true);



  // Handle mousedown separately to prevent selection clearing if clicking the tooltip

  document.addEventListener('mousedown', (e) => {

    if (e.target && e.target.id === 'tell-me-more-tooltip') {

      e.preventDefault(); 

    } else {

      tooltip.style.display = 'none';

    }

  });



  tooltip.addEventListener('click', (e) => {

    e.preventDefault();

    e.stopPropagation();

    

    if (selectedText) {

      // 1. Open Chatbot Drawer

      const panel = document.getElementById("dronacharya-panel");

      if (panel && !panel.classList.contains("active") && typeof window.toggleDronaPanel === 'function') {

        window.toggleDronaPanel();

      }

      

      // 2. Set the input text and send message

      const chatbotInput = document.getElementById('drona-input');

      if (chatbotInput) {

        chatbotInput.value = `Can you explain: ${selectedText}`;

        if (typeof window.sendDronaQuery === 'function') {

          window.sendDronaQuery();

        }

      }

      

      // Clean up

      window.getSelection().removeAllRanges();

      tooltip.style.display = 'none';

    }

  });

});



// --- EXTRA QUESTION BANK LOGIC ---



function showQuestionBank() {

    // Hide all major sections

    document.getElementById('dashboard-section')?.classList.add('hidden');

    document.getElementById('mock-exam-section')?.classList.add('hidden');

    document.getElementById('cbt-exam-section')?.classList.add('hidden');

    document.getElementById('lecture-mode-section')?.classList.add('hidden');

    

    // Show bank section

    const bankSection = document.getElementById('question-bank-section');

    if (bankSection) {

        bankSection.classList.remove('hidden');

        renderQuestionBank('gs'); // Default load GS

    }

    

    closeSidebar();

}



let currentArmourySubject = null;

let currentArmouryChapter = null;

let currentBankPage = 0;

const BANK_PAGE_SIZE = 50;

let currentBankPool = [];



function initQuestionArmoury() {

    if (typeof window.EXTRA_QUESTION_BANK === 'undefined') {

        document.getElementById('armoury-navigation').innerHTML = '<p>Error loading question bank.</p>';

        return;

    }

    currentArmourySubject = null;

    currentArmouryChapter = null;

    renderArmouryBreadcrumb();

    renderArmourySubjects();

}



function renderArmouryBreadcrumb() {

    const breadcrumb = document.getElementById('armoury-breadcrumb');

    let html = `<span onclick="initQuestionArmoury()">Question Armoury</span>`;

    

    if (currentArmourySubject && currentArmouryChapter) {

        html += ` &nbsp;>&nbsp; <span>${currentArmourySubject}</span> &nbsp;>&nbsp; <span>${currentArmouryChapter}</span>`;

    }

    

    breadcrumb.innerHTML = html;

}



function renderArmourySubjects() {

    document.getElementById('bank-container').style.display = 'none';

    document.getElementById('load-more-btn').style.display = 'none';

    

    const nav = document.getElementById('armoury-navigation');

    nav.style.display = 'block'; // Use block for accordion

    nav.className = ''; // Remove grid layout

    nav.innerHTML = '';

    

    const subjects = Object.keys(window.EXTRA_QUESTION_BANK || {});

    subjects.forEach(subject => {

        let count = 0;

        const chapters = window.EXTRA_QUESTION_BANK[subject];

        for (let c in chapters) {

            count += chapters[c].length;

        }

        

        const accordionGroup = document.createElement('div');

        accordionGroup.className = 'accordion-group';

        

        const header = document.createElement('div');

        header.className = 'accordion-header';

        header.innerHTML = `

            <div style="display:flex; flex-direction:column; gap:2px;">

                <span style="font-weight:600;">${subject}</span>

                <span style="font-size:0.7rem; color:var(--text-muted); font-family:var(--font-mono);">${count} Questions</span>

            </div>

            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor">

                <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />

            </svg>

        `;

        

        const content = document.createElement('div');

        content.className = 'accordion-content';

        

        for (let chapter in chapters) {

            const chCount = chapters[chapter].length;

            const chapterDiv = document.createElement('div');

            chapterDiv.style.margin = "12px 0 12px 4px";

            chapterDiv.style.borderLeft = "1px solid rgba(255,255,255,0.04)";

            chapterDiv.style.paddingLeft = "8px";

            

            const btn = document.createElement('div');

            btn.className = 'topic-btn';

            btn.style.display = "flex";

            btn.style.justifyContent = "space-between";

            btn.style.alignItems = "center";

            btn.onclick = (e) => {

                e.stopPropagation();

                openArmouryChapter(subject, chapter);

            };

            btn.innerHTML = `

                <span style="font-size:0.85rem;">${chapter}</span>

                <span style="font-size:0.7rem; color:var(--text-muted); font-family:var(--font-mono);">${chCount} Qs</span>

            `;

            chapterDiv.appendChild(btn);

            content.appendChild(chapterDiv);

        }

        

        header.addEventListener('click', () => {

            const isOpen = accordionGroup.classList.contains('open');

            if (isOpen) {

                accordionGroup.classList.remove('open');

            } else {

                accordionGroup.classList.add('open');

            }

        });

        

        accordionGroup.appendChild(header);

        accordionGroup.appendChild(content);

        nav.appendChild(accordionGroup);

    });

}



function openArmouryChapter(subject, chapter) {

    currentArmourySubject = subject;

    currentArmouryChapter = chapter;

    renderArmouryBreadcrumb();

    

    document.getElementById('armoury-navigation').style.display = 'none';

    document.getElementById('bank-container').style.display = 'block';

    document.getElementById('load-more-btn').style.display = 'inline-block';

    

    currentBankPool = window.EXTRA_QUESTION_BANK[currentArmourySubject][currentArmouryChapter] || [];

    currentBankPage = 0;

    

    const container = document.getElementById('bank-container');

    container.innerHTML = '';

    

    loadMoreBankQuestions();

}



// Keep old wrapper function for sidebar compatibility

function renderQuestionBank(subject) {

    initQuestionArmoury();

}



function loadMoreBankQuestions() {

    const container = document.getElementById('bank-container');

    const pool = currentBankPool;

    

    const start = currentBankPage * BANK_PAGE_SIZE;

    const end = Math.min(start + BANK_PAGE_SIZE, pool.length);

    

    for (let i = start; i < end; i++) {

        const q = pool[i];

        if (!q) continue;

        

        const card = document.createElement('div');

        card.className = 'bank-card';

        

        // Options UI

        let optionsHtml = '<div class="bank-options">';

        (q.options || []).forEach((opt, idx) => {

            const isCorrect = idx === q.correct;

            optionsHtml += `<div class="bank-opt" data-correct="${isCorrect}" onclick="handleBankOptionClick(this)">${String.fromCharCode(65 + idx)}. ${opt}</div>`;

        });

        optionsHtml += '</div>';

        

        card.innerHTML = `

            <div class="bank-q-text" id="bank-q-text-${i}">

                Q${i+1}. ${q.question}

            </div>

            ${optionsHtml}

            <div style="margin-top: 15px; display: flex; gap: 10px;">

                <button class="bank-reveal-btn" onclick="revealBankSolution(this)" style="margin-top: 0; flex: 1;">Reveal Solution</button>

                <button class="bank-reveal-btn up-armour-btn" onclick="upArmourQuestion(this, ${i})" style="margin-top: 0; flex: 1; background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; border: none;">

                    Up-Armour It

                </button>

            </div>

            <div class="bank-solution" style="display: none; margin-top: 15px;">

                <strong>Correct Answer:</strong> ${String.fromCharCode(65 + q.correct)}<br><br>

                <div class="explanation-text">${q.explanation || 'No detailed explanation provided.'}</div>

            </div>

        `;

        

        container.appendChild(card);

    }

    

    currentBankPage++;

    

    const loadBtn = document.getElementById('load-more-btn');

    if (end < pool.length) {

        loadBtn.style.display = 'inline-block';

    } else {

        loadBtn.style.display = 'none';

    }

}



function revealBankSolution(btn) {

    const card = btn.closest('.bank-card');

    const solutionDiv = card.querySelector('.bank-solution');

    const opts = card.querySelectorAll('.bank-opt');

    

    // Highlight correct option

    opts.forEach(opt => {

        if (opt.getAttribute('data-correct') === 'true') {

            opt.classList.add('correct');

        }

    });

    

    // Toggle solution visibility

    if (solutionDiv.style.display === 'none') {

        solutionDiv.style.display = 'block';

        btn.innerText = 'Hide Solution';

    } else {

        solutionDiv.style.display = 'none';

        btn.innerText = 'Reveal Solution';

        opts.forEach(opt => opt.classList.remove('correct'));

    }

}



function handleBankOptionClick(optElement) {

    const container = optElement.closest('.bank-options');

    if (container.classList.contains('answered')) return; // Already answered

    

    container.classList.add('answered'); // Prevent further clicks

    

    const isCorrect = optElement.getAttribute('data-correct') === 'true';

    

    if (isCorrect) {

        optElement.classList.add('correct');

    } else {

        optElement.classList.add('incorrect');

        // Find and highlight the correct option

        const options = container.querySelectorAll('.bank-opt');

        options.forEach(opt => {

            if (opt.getAttribute('data-correct') === 'true') {

                opt.classList.add('correct');

            }

        });

    }

    

    // Disable hover effects after answered

    const allOptions = container.querySelectorAll('.bank-opt');

    allOptions.forEach(opt => {

        opt.style.cursor = 'default';

    });

    

    // Automatically reveal solution

    const card = optElement.closest('.bank-card');

    const solution = card.querySelector('.bank-solution');

    const revealBtn = card.querySelector('.bank-reveal-btn');

    if (solution && solution.style.display === 'none') {

        solution.style.display = 'block';

        if (revealBtn) revealBtn.innerText = 'Hide Solution';

    }

}



// --- UP-ARMOUR LOGIC ---

async function upArmourQuestion(btn, index) {

    const pool = currentBankPool || [];

    const q = pool[index];

    if (!q) return;



    const originalBtnText = btn.innerHTML;

    btn.innerHTML = 'Up-Armouring...';

    btn.disabled = true;



    const prompt = `You are an expert UPSC/NDA/CDS exam setter. I have a simple multiple choice question. Your task is to "Up-Armour" this question, meaning make it significantly more difficult, analytical, and conceptual (e.g., using Statement I and Statement II, or multi-statement format common in UPSC exams).

    

CRUCIAL RULE: You MUST keep the EXACT SAME options, meaning the correct answer must still be Option ${String.fromCharCode(65 + q.correct)}. 



Original Question: ${q.question}

Options:

A. ${q.options[0]}

B. ${q.options[1]}

C. ${q.options[2]}

D. ${q.options[3]}



Return the response in this exact format:

[NEW_QUESTION]

(Write the new, harder question text here)

[NEW_EXPLANATION]

(Write a detailed, advanced explanation justifying the answer here)`;



    try {

        const response = await fetch('/api/gemini', {

            method: 'POST',

            headers: { 'Content-Type': 'application/json' },

            body: JSON.stringify({

                model: 'gemini-1.5-flash',

                stream: false,

                contents: [{ parts: [{ text: prompt }] }]

            })

        });



        if (!response.ok) throw new Error("Failed to generate up-armoured question");

        const data = await response.json();

        const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";



        const questionMatch = aiText.match(/\[NEW_QUESTION\]\s*(?:\*\*)?([\s\S]*?)(?:\*\*)?\s*\[NEW_EXPLANATION\]/i);

        const expMatch = aiText.match(/\[NEW_EXPLANATION\]\s*(?:\*\*)?([\s\S]*)/i);



        if (questionMatch && questionMatch[1]) {

            const card = btn.closest('.bank-card');

            const qTextDiv = card.querySelector('.bank-q-text');

            qTextDiv.innerHTML = `<span style="color: #f59e0b; font-weight: bold;">[UP-ARMOURED] Q${index+1}.</span> ${questionMatch[1].trim().replace(/\n/g, '<br>')}`;

            

            if (expMatch && expMatch[1]) {

                const expDiv = card.querySelector('.explanation-text');

                if (expDiv) {

                    expDiv.innerHTML = `<br><strong style="color: #f59e0b;">Advanced Explanation:</strong><br>${expMatch[1].trim().replace(/\n/g, '<br>')}`;

                }

            }

            

            btn.innerHTML = 'Up-Armoured';

            btn.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';

        } else {

            throw new Error("Invalid format returned by AI");

        }

    } catch (err) {

        console.error("Up-armour failed", err);

        btn.innerHTML = 'Failed';

        btn.disabled = false;

        setTimeout(() => { btn.innerHTML = originalBtnText; }, 2000);

    }

}



// ==========================================

// MOBILE RESPONSIVENESS LOGIC

// ==========================================

document.addEventListener("DOMContentLoaded", () => {

  const toggleBtn = document.getElementById("mobile-menu-toggle");

  const overlay = document.getElementById("sidebar-overlay");

  const sidebarLinks = document.querySelectorAll(".nav-item");



  function toggleSidebar() {

    document.body.classList.toggle("sidebar-open");

  }



  function closeSidebar() {

    document.body.classList.remove("sidebar-open");

  }



  if (toggleBtn) {

    toggleBtn.addEventListener("click", toggleSidebar);

  }

  if (overlay) {

    overlay.addEventListener("click", closeSidebar);

  }



  sidebarLinks.forEach(link => {

    link.addEventListener("click", () => {

      // Small delay allows the visual click effect before sliding out

      setTimeout(closeSidebar, 150);

    });

  });



  // GLOBAL SIDEBAR SWIPE GESTURES

  let touchStartX = 0;

  let touchStartY = 0;



  document.addEventListener('touchstart', e => {

    touchStartX = e.changedTouches[0].screenX;

    touchStartY = e.changedTouches[0].screenY;

  }, { passive: true });



  document.addEventListener('touchend', e => {

    const touchEndX = e.changedTouches[0].screenX;

    const touchEndY = e.changedTouches[0].screenY;

    const deltaX = touchEndX - touchStartX;

    const deltaY = touchEndY - touchStartY;



    // Check if horizontal swipe is dominant and significant

    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 40) {

      if (deltaX > 0 && touchStartX < 40) {

        // Swipe Right from left edge -> Open Sidebar

        document.body.classList.add("sidebar-open");

      } else if (deltaX < 0 && document.body.classList.contains("sidebar-open")) {

        // Swipe Left -> Close Sidebar

        closeSidebar();

      }

    }

  }, { passive: true });



  // VOCAB BUILDER SWIPE GESTURES

  const vocabViewWord = document.getElementById("vocab-view-word");

  if (vocabViewWord) {

    let vocabStartX = 0;

    let vocabStartY = 0;

    vocabViewWord.addEventListener('touchstart', e => {

      vocabStartX = e.changedTouches[0].screenX;

      vocabStartY = e.changedTouches[0].screenY;

    }, { passive: true });

    

    vocabViewWord.addEventListener('touchend', e => {

      const vocabEndX = e.changedTouches[0].screenX;

      const vocabEndY = e.changedTouches[0].screenY;

      const dX = vocabEndX - vocabStartX;

      const dY = vocabEndY - vocabStartY;

      

      // Swipe left on vocab flashcard (ignore if vertical scrolling)

      if (Math.abs(dX) > Math.abs(dY) && dX < -40) {

        if (typeof window.loadRandomWord === 'function') {

           window.loadRandomWord();

        }

      }

    }, { passive: true });

  }

});







// --- ONBOARDING & ADMIN LOGIC ---

window.submitOnboardingPayment = async function() {

  const txId = document.getElementById('onboarding-transaction-id').value;

  if (!txId) {

    alert('Please enter a Transaction ID.');

    return;

  }

  document.getElementById('onboarding-payment-msg').style.display = 'block';

  

  if (typeof STATE !== 'undefined' && STATE.activeProfile) {

    if (STATE.activeProfile.status === 'active') {

      alert('Your account is already active.');

      switchScreen('dashboard');

      return;

    }

    STATE.activeProfile.transaction_id = txId;

    STATE.activeProfile.status = 'locked';

    if (typeof saveState === 'function') saveState();

    

    // Update Supabase if available

    if (window.supabaseClient && STATE.activeProfile.id) {

      window.supabaseClient.from('user_profiles').update({ status: 'locked', transaction_id: txId }).eq('id', STATE.activeProfile.id).then();

    }

  }

  

  // Switch to locked screen

  setTimeout(() => { switchScreen('locked'); }, 1000);

};



// Mock users for offline admin dashboard

window.MOCK_ADMIN_USERS = [

  { email: 'rahul.sharma.nda@gmail.com', status: 'pending_payment', transaction_id: null, created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },

  { email: 'vikram.singh99@yahoo.com', status: 'locked', transaction_id: 'UTR987654321', created_at: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000).toISOString() },

  { email: 'ajay.kumar.cds@hotmail.com', status: 'active', transaction_id: 'UTR123456789', created_at: new Date(Date.now() - 100 * 24 * 60 * 60 * 1000).toISOString() },

  { email: 'neha.patil_afcat@gmail.com', status: 'active', transaction_id: 'UTR456789123', created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString() },

  { email: 'siddharth.verma21@gmail.com', status: 'pending_payment', transaction_id: null, created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() }

];



window.renderAdminDashboard = async function() {

  const tbody = document.getElementById('admin-users-list');

  if (!tbody) return;

  

  let displayUsers = [];

  

  if (window.supabaseClient) {

    const { data, error } = await window.supabaseClient.from('user_profiles').select('id, email, status, transaction_id, created_at, approved_at').order('created_at', { ascending: false });

    

    console.log("[Admin] Supabase user_profiles fetch data:", data);

    if (error) {

      console.error("[Admin] Supabase error fetching users:", error);

    }

    

    if (!error && data && data.length > 0) {

      displayUsers = data.map(d => ({

        id: d.id,

        email: d.email,

        status: d.status,

        transaction_id: d.transaction_id,

        created_at: d.created_at,

        approved_at: d.approved_at

      })).filter(u => u.email && u.email !== 'default_cadet');

    }

  }

  

  // Check if Supabase returned an error or empty data (don't fake it if they want real data)

  if (window.supabaseClient && displayUsers.length === 0) {

    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding: 20px; color: var(--text-muted);">No users found in Supabase (or RLS policy is blocking access). Check console logs.</td></tr>`;

    return;

  }

  

  // Fallback only if no users and no Supabase connection

  if (displayUsers.length === 0 && !window.supabaseClient) {

    let offlineUsers = [];

    try {

      offlineUsers = JSON.parse(localStorage.getItem('offline_users')) || [];

    } catch (e) {

      console.error(e);

    }

    

    // Merge MOCK users with offline users, avoiding duplicates by email

    const allOffline = [...window.MOCK_ADMIN_USERS];

    for (const u of offlineUsers) {

      if (!allOffline.find(mock => mock.email === u.email)) {

        allOffline.push(u);

      } else {

        // Update status if it changed

        const existing = allOffline.find(mock => mock.email === u.email);

        existing.status = u.status;

      }

    }

    

    displayUsers = allOffline;

    if (STATE.activeProfile && STATE.activeProfile.email !== 'trayodh@gmail.com' && !displayUsers.find(u => u.email === STATE.activeProfile.email)) {

      displayUsers.push(STATE.activeProfile);

    }

  }

  

  const newHTML = displayUsers.map((u) => {

    let accountAgeText = '-';

    if (u.created_at) {

      const diffMs = Date.now() - new Date(u.created_at).getTime();

      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (diffDays === 0) accountAgeText = 'Today';

      else if (diffDays < 30) accountAgeText = `${diffDays} day${diffDays > 1 ? 's' : ''}`;

      else {

        const months = Math.floor(diffDays / 30);

        accountAgeText = `${months} month${months > 1 ? 's' : ''}`;

      }

    }

    return `

    <tr style='border-bottom: 1px solid rgba(255,255,255,0.05);'>

      <td style='padding: 12px; font-weight: 600; display: flex; align-items: center; gap: 10px; white-space: nowrap;'>

        ${u.email}

        ${accountAgeText !== '-' ? `<span style='padding: 2px 8px; border-radius: 12px; background: rgba(255,255,255,0.08); color: var(--text-muted); font-size: 0.7rem; font-weight: 500;'>${accountAgeText}</span>` : ''}

      </td>

      <td style='padding: 12px;'>

        <span style='padding: 4px 8px; border-radius: 4px; font-size: 0.75rem; font-weight: 600; background: ${u.status === 'active' ? 'rgba(34,197,94,0.2)' : u.status === 'locked' ? 'rgba(239,68,68,0.2)' : 'rgba(234,179,8,0.2)'}; color: ${u.status === 'active' ? '#4ade80' : u.status === 'locked' ? '#ef4444' : '#eab308'};'>

          ${u.status.toUpperCase()}

        </span>

      </td>

      <td style='padding: 12px; font-family: monospace; color: var(--text-muted); font-size: 0.85rem;'>${u.transaction_id || '-'}</td>

      <td style='padding: 12px; display: flex; gap: 8px; align-items: center; white-space: nowrap;'>

        <button onclick='updateUserStatus("${u.id || u.email}", "active", this)' style='padding: 6px 14px; background: #10b981; color: #fff; border: none; border-radius: 4px; cursor: pointer; font-size: 0.75rem; font-weight: 600; display: inline-flex; align-items: center; gap: 4px; transition: all 0.2s; box-shadow: 0 1px 3px rgba(0,0,0,0.3);' onmouseover='this.style.background="#059669"' onmouseout='this.style.background="#10b981"'>✓ Approve</button>

        <button onclick='updateUserStatus("${u.id || u.email}", "locked", this)' style='padding: 6px 12px; background: #ef4444; color: #fff; border: none; border-radius: 4px; cursor: pointer; font-size: 0.75rem; font-weight: 600; transition: all 0.2s;' onmouseover='this.style.background="#dc2626"' onmouseout='this.style.background="#ef4444"'>Lock</button>

        <button onclick='updateUserStatus("${u.id || u.email}", "pending_payment", this)' style='padding: 6px 12px; background: #3b82f6; color: #fff; border: none; border-radius: 4px; cursor: pointer; font-size: 0.75rem; font-weight: 600; transition: all 0.2s;' onmouseover='this.style.background="#2563eb"' onmouseout='this.style.background="#3b82f6"'>Reject</button>

      </td>

    </tr>

  `;

  }).join('');

  if (tbody.innerHTML !== newHTML) {

    tbody.innerHTML = newHTML;

  }

  // Display diagnostic notice if running without active Supabase session
  try {
    let hasSupabaseSession = false;
    if (window.supabaseClient) {
      const { data } = await window.supabaseClient.auth.getSession();
      hasSupabaseSession = !!(data && data.session && data.session.user);
    }
    const existingBanner = document.getElementById('admin-session-notice');
    if (!hasSupabaseSession) {
      if (!existingBanner) {
        const banner = document.createElement('div');
        banner.id = 'admin-session-notice';
        banner.style.cssText = 'background: rgba(234, 179, 8, 0.1); border: 1px solid rgba(234, 179, 8, 0.3); border-radius: 8px; padding: 10px 16px; margin-bottom: 16px; display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 0.82rem; color: #fbbf24;';
        banner.innerHTML = `
          <div style="display: flex; align-items: center; gap: 8px;">
            <span>⚡</span>
            <span><strong>Local Admin Mode:</strong> Supabase requires a live session or the RPC helper to update cloud records. If buttons don't save, click to view the 1-click SQL fix.</span>
          </div>
          <button onclick="showSupabaseRlsHelpModal('setup', 'help')" style="padding: 4px 10px; background: #eab308; color: #000; font-weight: 600; border: none; border-radius: 4px; cursor: pointer; font-size: 0.75rem; white-space: nowrap;">SQL Helper</button>
        `;
        const card = tbody.closest('.card');
        if (card && card.parentNode) {
          card.parentNode.insertBefore(banner, card);
        }
      }
    } else if (existingBanner) {
      existingBanner.remove();
    }
  } catch(e) {}

};

window.showAdminToast = function(message, type = 'info') {
  let toast = document.getElementById('admin-toast-banner');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'admin-toast-banner';
    toast.style.cssText = 'position: fixed; bottom: 24px; right: 24px; z-index: 99999; padding: 12px 20px; border-radius: 8px; font-size: 0.9rem; font-weight: 600; box-shadow: 0 4px 16px rgba(0,0,0,0.4); display: flex; align-items: center; gap: 10px; transition: opacity 0.3s, transform 0.3s;';
    document.body.appendChild(toast);
  }
  const bg = type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6';
  toast.style.background = bg;
  toast.style.color = '#ffffff';
  toast.innerText = message;
  toast.style.opacity = '1';
  toast.style.transform = 'translateY(0)';
  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
  }, 3500);
};

window.showSupabaseRlsHelpModal = function(userIdOrEmail, targetStatus) {
  let modal = document.getElementById('supabase-rls-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'supabase-rls-modal';
    modal.className = 'modal-overlay';
    modal.style.cssText = 'display: flex; position: fixed; inset: 0; background: rgba(0,0,0,0.8); z-index: 100000; align-items: center; justify-content: center; padding: 20px;';
    document.body.appendChild(modal);
  }

  const sqlSnippet = `-- 1-Click Fix for Admin Approvals in Supabase SQL Editor:
CREATE OR REPLACE FUNCTION public.admin_set_user_status(target_user_id UUID, new_status TEXT)
RETURNS JSONB AS $$
DECLARE
  updated_row public.user_profiles%ROWTYPE;
BEGIN
  UPDATE public.user_profiles
  SET status = new_status,
      approved_at = CASE WHEN new_status = 'active' THEN NOW() ELSE approved_at END
  WHERE id = target_user_id
  RETURNING * INTO updated_row;

  IF FOUND THEN
    RETURN jsonb_build_object('success', true, 'id', updated_row.id, 'status', updated_row.status);
  ELSE
    RETURN jsonb_build_object('success', false, 'error', 'User not found');
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.admin_set_user_status(UUID, TEXT) TO anon, authenticated;

-- Also permit direct updates from the app
DROP POLICY IF EXISTS "Enable admin update all" ON public.user_profiles;
CREATE POLICY "Enable admin update all" ON public.user_profiles
FOR UPDATE USING (true) WITH CHECK (true);`;

  modal.innerHTML = `
    <div style="background: #111827; border: 1px solid rgba(255,255,255,0.15); border-radius: 12px; max-width: 650px; width: 100%; padding: 24px; color: #f3f4f6; box-shadow: 0 10px 40px rgba(0,0,0,0.8); position: relative; font-family: var(--font-main, sans-serif);">
      <button onclick="document.getElementById('supabase-rls-modal').style.display='none'" style="position: absolute; top: 16px; right: 16px; background: none; border: none; color: #9ca3af; font-size: 1.4rem; cursor: pointer;">&times;</button>
      
      <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
        <span style="font-size: 1.5rem;">⚠️</span>
        <h3 style="margin: 0; font-size: 1.2rem; color: #fbbf24;">Supabase Database Authorization Required</h3>
      </div>
      
      <p style="font-size: 0.88rem; color: #9ca3af; line-height: 1.5; margin-bottom: 16px;">
        The status for <strong style="color: #fff;">${userIdOrEmail}</strong> could not be saved to Supabase because Row-Level Security (RLS) requires database authorization. You are currently logged in via local admin mode.
      </p>

      <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; padding: 14px; margin-bottom: 16px;">
        <div style="font-weight: 600; font-size: 0.9rem; margin-bottom: 6px; color: #38bdf8;">Quick 10-Second Fix (Permanent 1-Click Approvals):</div>
        <p style="font-size: 0.8rem; color: #9ca3af; margin: 0 0 10px 0;">
          Run this short SQL snippet in your <a href="https://supabase.com/dashboard/project/usjzsdvsasjtsyzrvivx/sql/new" target="_blank" style="color: #60a5fa; text-decoration: underline;">Supabase SQL Editor</a>. It enables <code>SECURITY DEFINER</code> so you can approve users directly with 1 click:
        </p>
        <div style="position: relative;">
          <pre id="admin-sql-copy-code" style="background: #030712; padding: 12px; border-radius: 6px; font-size: 0.72rem; overflow-x: auto; color: #a7f3d0; margin: 0; max-height: 140px; border: 1px solid rgba(255,255,255,0.06);">${sqlSnippet.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
          <button id="copy-sql-btn" onclick="navigator.clipboard.writeText(document.getElementById('admin-sql-copy-code').innerText).then(() => { this.innerText = '✓ Copied!'; setTimeout(() => this.innerText = 'Copy SQL', 2000); })" style="position: absolute; top: 8px; right: 8px; padding: 4px 10px; background: #3b82f6; color: #fff; border: none; border-radius: 4px; font-size: 0.75rem; cursor: pointer;">Copy SQL</button>
        </div>
      </div>

      <div style="display: flex; gap: 10px; justify-content: flex-end;">
        <button onclick="document.getElementById('supabase-rls-modal').style.display='none'; if(typeof toggleAuthMode === 'function'){ document.getElementById('auth-modal').style.display='flex'; }" style="padding: 8px 16px; background: rgba(255,255,255,0.1); color: #fff; border: 1px solid rgba(255,255,255,0.2); border-radius: 6px; cursor: pointer; font-size: 0.85rem;">
          Sign In with Supabase
        </button>
        <button onclick="document.getElementById('supabase-rls-modal').style.display='none'" style="padding: 8px 20px; background: #10b981; color: #fff; border: none; border-radius: 6px; cursor: pointer; font-size: 0.85rem; font-weight: 600;">
          Done (Close)
        </button>
      </div>
    </div>
  `;
  modal.style.display = 'flex';
};

window.updateUserStatus = async function(userIdOrEmail, newStatus, btnEl) {
  let originalBtnText = '';
  if (btnEl) {
    btnEl.disabled = true;
    originalBtnText = btnEl.innerText;
    btnEl.innerText = newStatus === 'active' ? 'Approving...' : 'Updating...';
    btnEl.style.opacity = '0.6';
  }

  try {
    let success = false;
    let rlsBlocked = false;

    // 1. Try server-side endpoint first (works seamlessly if service key is in .env or via server)
    try {
      const serverRes = await fetch('/api/admin/update-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: userIdOrEmail.includes('-') ? userIdOrEmail : null,
          email: !userIdOrEmail.includes('-') ? userIdOrEmail : null,
          status: newStatus
        })
      });
      if (serverRes.ok) {
        const json = await serverRes.json();
        if (json.success) {
          success = true;
        } else if (json.requiresServiceKey) {
          rlsBlocked = true;
        }
      }
    } catch (e) {
      console.warn("[Admin] Server endpoint unreachable, falling back to direct client:", e);
    }

    // 2. Try Supabase RPC 'admin_set_user_status' if not yet successful
    if (!success && window.supabaseClient && userIdOrEmail.includes('-')) {
      try {
        const { data, error } = await window.supabaseClient.rpc('admin_set_user_status', {
          target_user_id: userIdOrEmail,
          new_status: newStatus
        });
        if (!error && data && data.success !== false) {
          success = true;
        }
      } catch (e) {
        console.warn("[Admin] RPC admin_set_user_status attempt failed:", e);
      }
    }

    // 3. Try direct client-side Supabase update
    if (!success && window.supabaseClient && userIdOrEmail.includes('-')) {
      try {
        let updateData = { status: newStatus };
        if (newStatus === 'active') {
          updateData.approved_at = new Date().toISOString();
        }
        const { data, error } = await window.supabaseClient
          .from('user_profiles')
          .update(updateData)
          .eq('id', userIdOrEmail)
          .select();

        if (!error && Array.isArray(data) && data.length > 0) {
          success = true;
        } else if (!error && Array.isArray(data) && data.length === 0) {
          // 0 rows updated means RLS rejected it
          rlsBlocked = true;
        } else if (error) {
          console.error("[Admin] Supabase direct update error:", error);
          rlsBlocked = true;
        }
      } catch (e) {
        console.error("[Admin] Exception during Supabase update:", e);
      }
    }

    // 4. Update offline / local users storage as well
    let offlineUsers = [];
    try {
      offlineUsers = JSON.parse(localStorage.getItem('offline_users')) || [];
    } catch(e) {}
    
    let u = offlineUsers.find(item => item.id === userIdOrEmail || item.email === userIdOrEmail);
    if (!u) {
      const mockU = (window.MOCK_ADMIN_USERS || []).find(m => m.email === userIdOrEmail || m.id === userIdOrEmail);
      if (mockU) {
        u = { ...mockU };
        offlineUsers.push(u);
      }
    }
    if (u) {
      u.status = newStatus;
      if (newStatus === 'active') u.approved_at = new Date().toISOString();
      localStorage.setItem('offline_users', JSON.stringify(offlineUsers));
      if (!userIdOrEmail.includes('-')) {
        success = true; // offline mock user updated
      }
    }

    // Update active user state if modifying self
    if (STATE.activeProfile && (STATE.activeProfile.id === userIdOrEmail || STATE.activeProfile.email === userIdOrEmail)) {
      STATE.activeProfile.status = newStatus;
      if (typeof saveState === 'function') saveState();
    }

    // 5. Handle Outcome
    if (success) {
      showAdminToast(`✓ User status set to ${newStatus.toUpperCase()}!`, 'success');
      await renderAdminDashboard();
    } else if (rlsBlocked) {
      showSupabaseRlsHelpModal(userIdOrEmail, newStatus);
    } else {
      alert(`Could not update user status to ${newStatus}. Please check console logs.`);
      await renderAdminDashboard();
    }

  } catch (err) {
    console.error("[Admin] updateUserStatus error:", err);
    alert("Error updating user status: " + err.message);
  } finally {
    if (btnEl) {
      btnEl.disabled = false;
      btnEl.innerText = originalBtnText;
      btnEl.style.opacity = '1';
    }
  }
};

// Military C2 Clocks

setInterval(() => {

    const utcEl = document.getElementById('clock-utc');

    const istEl = document.getElementById('clock-ist');

    const now = new Date();

    

    if (utcEl) {

        utcEl.innerText = now.toISOString().substring(11, 19) + ' Z';

    }

    if (istEl) {

        istEl.innerText = now.toLocaleTimeString('en-US', { timeZone: 'Asia/Kolkata', hour12: false }) + ' IST';

    }

}, 1000);





function renderCaSportsTable() {

  const wrapper = document.getElementById("ca-sports-table-wrapper");

  if (!wrapper) return;



  const sports = window.CA_SPORTS_DATA || [];



  if (sports.length === 0) {

    wrapper.innerHTML = `<p style="color: var(--text-secondary); padding: 20px;">No sports data loaded.</p>`;

    return;

  }



  const rows = sports.map(s => 

    `<tr style="border-bottom: 1px solid var(--border);">

      <td style="padding: 12px; color: var(--text-primary); font-weight: 500;">${s.event || '-'}</td>

      <td style="padding: 12px; color: var(--accent);">${s.winner || '-'}</td>

      <td style="padding: 12px; color: var(--text-secondary);">${s.country || '-'}</td>

      <td style="padding: 12px; color: var(--text-secondary);">${s.placeHeld || '-'}</td>

    </tr>`

  ).join('');



  wrapper.innerHTML = `

    <table style="width: 100%; min-width: 800px; border-collapse: collapse; text-align: left; font-size: 0.95rem; table-layout: fixed;">

      <thead style="background: rgba(255,255,255,0.02);">

        <tr style="border-bottom: 1px solid var(--border);">

          <th style="padding: 15px 12px; color: var(--text-muted); font-weight: 600; width: 35%;">Event / Sport</th>

          <th style="padding: 15px 12px; color: var(--text-muted); font-weight: 600; width: 25%;">Winner(s)</th>

          <th style="padding: 15px 12px; color: var(--text-muted); font-weight: 600; width: 15%;">Country</th>

          <th style="padding: 15px 12px; color: var(--text-muted); font-weight: 600; width: 25%;">Place Held</th>

        </tr>

      </thead>

      <tbody>${rows}</tbody>

    </table>

  `;

}



// ==========================================

// DEFCON DYNAMIC WIDGET LOGIC

// ==========================================

function initDefconWidget() {

  const card = document.getElementById('defcon-card');

  const levelEl = document.getElementById('defcon-level');

  const examNameEl = document.getElementById('defcon-exam-name');

  const subtitleEl = document.getElementById('defcon-subtitle');



  if (!card || !levelEl || !examNameEl || !subtitleEl) return;



  const exams = {
    afcat: { name: "AFCAT 1 2027", date: new Date("2027-01-31T10:00:00+05:30").getTime(), dateLabel: "31 Jan 2027" },
    nda: { name: "NDA 1 2027", date: new Date("2027-04-11T10:00:00+05:30").getTime(), dateLabel: "11 Apr 2027" },
    cds: { name: "CDS 1 2027", date: new Date("2027-04-11T09:00:00+05:30").getTime(), dateLabel: "11 Apr 2027" }
  };



  function updateDefcon() {
    const now = Date.now();
    const selector = document.getElementById("countdown-exam-selector");
    let targetKey = selector ? selector.value : "afcat";
    if (targetKey === "auto") {
      let nearestKey = "afcat";
      let minDiff = Infinity;
      for (const [key, info] of Object.entries(exams)) {
        const diff = info.date - now;
        if (diff > 0 && diff < minDiff) {
          minDiff = diff;
          nearestKey = key;
        }
      }
      targetKey = nearestKey;
    }
    const targetExam = exams[targetKey] || exams.afcat;
    const distance = targetExam.date - now;
    if (distance <= 0) {
      setDefconState(1, targetExam.name, `EXAM DAY • ${targetExam.dateLabel}`);
    } else if (distance / (1000 * 60 * 60 * 24) <= 30) {
      setDefconState(3, targetExam.name, `HIGH READINESS • ${targetExam.dateLabel}`);
    } else {
      setDefconState(2, targetExam.name, `APPLICATION PHASE • ${targetExam.dateLabel}`);
    }
  }

  

  function setDefconState(level, name, subtitle) {

    levelEl.textContent = `DEFCON ${level}`;

    examNameEl.textContent = name;

    subtitleEl.textContent = subtitle;

    

    card.className = `metric-card defcon-state-${level}`;

  }



  // Initial update

  updateDefcon();

  

  // Update hourly to ensure midnight rolls are caught without page reload

  setInterval(updateDefcon, 1000 * 60 * 60);

}



document.addEventListener('DOMContentLoaded', initDefconWidget);



// ==========================================

// SHARE APP WIDGET LOGIC

// ==========================================

window.SUBJECT_IMAGES = {
  "reasoning": [
    "images/afcat_dot_situation.png",
    "images/afcat_embedded_figures.png",
    "images/afcat_venn_diagram.png",
    "images/reasoning_verbal_nonverbal.png"
  ],
  "maths": [
    "images/algebra_quadratic_complex.png",
    "images/arithmetic_percentages.png",
    "images/calculus_limits_derivatives.png",
    "images/coordinate_geometry.png",
    "images/statistics_probability.png",
    "images/trigonometry_unit_circle.png"
  ],
  "biology": [
    "images/animal_plant_kingdoms.png",
    "images/cell_diagram.png",
    "images/cell_division_mitosis.png",
    "images/chromosome_structure.png",
    "images/flower_parts_diagram.png",
    "images/human_body_systems.png",
    "images/human_circulatory_heart.png",
    "images/human_digestive_system.png",
    "images/human_eye_prism_diagram.png",
    "images/human_nervous_system.png",
    "images/photosynthesis_respiration_diagram.png"
  ],
  "geography": [
    "images/atmospheric-circulation.jpg",
    "images/clouds_diagram.png",
    "images/earth-atmosphere.jpg",
    "images/earth-interior.jpg",
    "images/geo_atmosphere.png",
    "images/geo_earth_interior.png",
    "images/geo_india_national_parks.png",
    "images/geo_india_rainfall.png",
    "images/geo_india_rivers.png",
    "images/geo_india_soils.png",
    "images/geo_india_vegetation.png",
    "images/glacial-landforms.jpg",
    "images/india_dams_map.png",
    "images/india_dams_rivers_detailed.png",
    "images/india_highways_map.png",
    "images/india_latlong_map.png",
    "images/india_monsoon_patterns.png",
    "images/india_mountains_map.png",
    "images/india_parks_map.png",
    "images/india_plateaus_passes_map.png",
    "images/india_resources_map.png",
    "images/india_rivers_map.png",
    "images/india_soils_map.png",
    "images/india_transport_map.png",
    "images/landforms_diagram.png",
    "images/mountains-formation.jpg",
    "images/types-of-rainfall.jpg",
    "images/volcanic-systems.jpg",
    "images/world_climatic_zones_map.png",
    "images/world_ocean_currents_map.png",
    "images/world_tectonics_map.png"
  ],
  "chemistry": [
    "images/atomic_structure_periodic_table.png",
    "images/chemical_bonding_reactions.png",
    "images/chemistry_reactions_everyday.png"
  ],
  "current_affairs": [
    "images/current_affairs_india.png",
    "images/current_affairs_world.png",
    "images/defence_organisations_weapons.png",
    "images/space_technology_defence.png"
  ],
  "general": [
    "images/economics_market_gdp_diagram.png",
    "images/environment_laws_treaties.png"
  ],
  "physics": [
    "images/em_waves_chart.png",
    "images/mirrors_lens_ray_diagrams.png",
    "images/newtons_laws_mechanics_diagram.png",
    "images/physics_circuit_diagram.png",
    "images/physics_ray_diagram.png",
    "images/thermodynamics_heat_diagram.png"
  ],
  "english": [
    "images/english_grammar_chart.png",
    "images/english_sentence_skills.png",
    "images/english_vocabulary_chart.png"
  ],
  "history": [
    "images/freedom_movement_timeline.png",
    "images/harappan_civilization_map.png",
    "images/history_1857_revolt_map.png",
    "images/history_mauryan_gupta_map.png",
    "images/mughal_empire_map.png"
  ],
  "polity": [
    "images/indian_constitution_structure.png",
    "images/polity_elections_constitution.png"
  ]
};

document.addEventListener('DOMContentLoaded', () => {

  const shareBtn = document.getElementById('share-app-btn');

  if (shareBtn) {

    shareBtn.addEventListener('click', () => {

      const shareData = {

        title: 'Jayastra - Defence Exams Revision',

        text: 'Check out Jayastra, the AI-powered revision platform for NDA, CDS, and AFCAT!',

        url: window.location.origin

      };

      

      if (navigator.share) {

        navigator.share(shareData).catch((error) => console.log('Error sharing:', error));

      } else {

        // Fallback: copy to clipboard

        navigator.clipboard.writeText(shareData.url).then(() => {

          alert('Link copied to clipboard! Share it with your friends.');

        }).catch(() => {

          alert('Unable to copy link. Please manually copy the URL to share.');

        });

      }

    });

  }

});

// SPECIAL THEME FOR GOALGETTER
let specialThemeApplied = false;
setInterval(() => {
  if (typeof STATE !== 'undefined' && STATE.activeProfile && STATE.activeProfile.email === 'goalgetterrr333@gmail.com' && !specialThemeApplied) {
    specialThemeApplied = true;
    applyGoalGetterTheme();
  }
}, 1000);

function applyGoalGetterTheme() {
  const style = document.createElement('style');
  style.innerHTML = `
    :root {
      --bg-primary: #1e0b2d !important;
      --bg-secondary: #2d1341 !important;
      --bg-tertiary: #401b5c !important;
      --text-bright: #ffffff !important;
      --text-primary: #fff0f5 !important;
      --text-secondary: #ffb6c1 !important;
      --text-muted: #ff99aa !important;
      --accent: #ff69b4 !important;
      --border: #5b2c7e !important;
      --surface-dark: #2d1341 !important;
    }
    body {
      background: linear-gradient(135deg, #1e0b2d 0%, #371452 100%) !important;
      background-attachment: fixed !important;
    }
    .sidebar { background: rgba(45, 19, 65, 0.95) !important; border-right: 2px solid var(--border) !important; }
    .glass-panel, .metric-card, .menu-item { background: rgba(64, 27, 92, 0.8) !important; border: 1px solid var(--border) !important; color: var(--text-primary) !important; backdrop-filter: blur(10px); }
    .menu-item:hover { background: var(--border) !important; color: white !important; }
    .menu-item.active { background: var(--accent) !important; color: white !important; box-shadow: 0 0 15px rgba(255,105,180,0.4); }
    #app-header h1 { color: var(--text-bright) !important; text-shadow: 2px 2px 8px rgba(255,105,180,0.5) !important; font-weight: 700; }
    .progress-bar-fill, .token-buy-btn { border-color: var(--accent) !important; background: linear-gradient(90deg, #ff69b4, #da70d6) !important; color: white !important; }
    * { font-family: 'Inter', 'Segoe UI', Roboto, sans-serif !important; }
  `;
  document.head.appendChild(style);

  if (typeof window.syncExamNotificationBanner === 'function') {
    window.syncExamNotificationBanner();
  }

  // Background music via HTML5 Audio (Invisible)
  const startAudio = () => {
    if (window.ggAudio) return;
    
    const oldWidget = document.getElementById('goalgetter-audio-widget');
    if (oldWidget) oldWidget.remove();
    const oldContainer = document.getElementById('goalgetter-audio-container');
    if (oldContainer) oldContainer.remove();

    window.ggAudio = new Audio('/assets/tum_se_hi.webm');
    window.ggAudio.loop = true;
    
    const tryPlay = () => {
      if (window.ggAudio.paused) {
        window.ggAudio.play().catch(e => console.log("Waiting for user interaction..."));
      }
    };
    
    document.addEventListener('click', tryPlay);
    document.addEventListener('keydown', tryPlay);
    tryPlay();
  };

  startAudio();


}

// --- Geography Map Modal Interaction ---
document.addEventListener('click', function(e) {
  if (e.target && e.target.classList && e.target.classList.contains('geo-tag')) {
    const lat = e.target.getAttribute('data-lat');
    const lng = e.target.getAttribute('data-lng');
    const desc = e.target.getAttribute('data-desc');
    const title = e.target.innerText || 'Location';
    
    document.getElementById('geo-map-title').innerText = title;
    document.getElementById('geo-map-description').innerText = desc || `Coordinates: ${lat}, ${lng}`;
    
    // Using a simple static map provider as a placeholder (Yandex Static Maps)
    document.getElementById('geo-map-image').src = `https://static-maps.yandex.ru/1.x/?ll=${lng},${lat}&size=600,400&z=6&l=map&pt=${lng},${lat},pm2rdl`;
    document.getElementById('geo-map-modal').style.display = 'flex';
  }
});

// --- Multi-Statement Checkpoint Interaction ---
document.addEventListener('click', function(e) {
  if (e.target && e.target.classList && e.target.classList.contains('msc-option')) {
    const optionBtn = e.target;
    if (optionBtn.classList.contains('selected-correct') || optionBtn.classList.contains('selected-wrong')) {
      return;
    }
    
    const checkpointContainer = optionBtn.closest('.msc-checkpoint');
    const isCorrect = optionBtn.getAttribute('data-correct') === 'true';
    
    const allOptions = checkpointContainer.querySelectorAll('.msc-option');
    allOptions.forEach(btn => {
      btn.style.pointerEvents = 'none';
      if (btn.getAttribute('data-correct') === 'true') {
        btn.classList.add('selected-correct');
      }
    });
    
    if (!isCorrect) {
      optionBtn.classList.add('selected-wrong');
    }
    
    const explanationDiv = checkpointContainer.querySelector('.msc-explanation');
    if (explanationDiv) {
      explanationDiv.style.display = 'block';
    }
  }
});
