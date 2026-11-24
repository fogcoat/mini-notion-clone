// 1. Grab the editor canvas and all toolbar formatting buttons
const editorContent = document.getElementById('editor-content');
const formatButtons = document.querySelectorAll('.tool-btn');
formatButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const command = button.dataset.command;
    document.execCommand(command, false, null);
    editorContent.focus();
    // Sync the newly formatted HTML to the active page and persist it
    const activePage = pages.find((page) => page.id === activePageId);
    if (activePage) {
      activePage.content = editorContent.innerHTML;
      activePage.updatedAt = Date.now();
      savePages();
    }
  });
});


const pageList = document.getElementById('page-list');
const pageTitleInput = document.getElementById('page-title');


const STORAGE_KEY = 'notion_clone_pages';
const ACTIVE_PAGE_KEY = 'notion_clone_active_id';

// 1. Load saved pages from localStorage (or fall back to your default starter pages)
const savedPages = localStorage.getItem(STORAGE_KEY);
let pages = savedPages
  ? JSON.parse(savedPages) /* TODO: Parse savedPages back into an array */
  : [
      { id: '1', title: 'Welcome Note', content: '<p>test content for welcome note</p>', updatedAt: Date.now() },
      { id: '2', title: 'Project Ideas', content: '<p>Here are some project ideas to consider.</p>', updatedAt: Date.now() }
    ];

let activePageId = localStorage.getItem(ACTIVE_PAGE_KEY) || (pages.length > 0 ? pages[0].id : null);

// 2. Helper function to persist current state to localStorage
function savePages() {
  // TODO: Save JSON.stringify(pages) under STORAGE_KEY
  // TODO: Save activePageId (or '' if null) under ACTIVE_PAGE_KEY
  localStorage.setItem(STORAGE_KEY, JSON.stringify(pages));
  localStorage.setItem(ACTIVE_PAGE_KEY, activePageId || '');
}

savePages(); // Save initial state on load



function renderPageList() {
  // Clear #page-list and render each page object as an <li>
  pageList.innerHTML = ''; 


  /*
  constructing the list of pages dynamically by iterating over the pages array. For each page, we create a list item (li) and set its class to 'page-item'. If the page's id matches the activePageId, we add the 'active' class to highlight it. We also create a span for the page title and a delete button for each page. Finally, we append these elements to the li and then append the li to the pageList.

  ^ double check at some point, i did not write that comment.
  */

  pages.forEach(page => {
    const li = document.createElement('li');
    li.className = 'page-item';
    if (page.id === activePageId) {
      li.classList.add('active');
    }
    li.addEventListener('click', () => {
      activePageId = page.id;
      renderPageList();
      loadActivePage();
      savePages(); // Persist the active page change
    });
    
  

    const titleSpan = document.createElement('span'); // creating a span for the page title
    titleSpan.textContent = page.title || "Untitled Page"; // setting the text content of the span to the page title


    const deleteBtn = document.createElement('button'); // creating a delete button for each page
    deleteBtn.className = 'delete-btn'; // assigning the class name for styling
    deleteBtn.title = 'Delete page'; // adding a tooltip for better UX
    deleteBtn.textContent = '×'; // delete button symbol
    deleteBtn.addEventListener('click', (event) => {
      event.stopPropagation(); // Prevent the click from triggering the li click event
      pages = pages.filter(p => p.id !== page.id);
      if (activePageId === page.id) {
        activePageId = pages.length > 0 ? pages[0].id : null; // Set to first page or null if no pages left
      }
      renderPageList();
      loadActivePage();
      savePages(); // Persist the page deletion
    });

    li.appendChild(titleSpan);
    li.appendChild(deleteBtn);
    pageList.appendChild(li);
  });
}

function loadActivePage() {
  // Find the active page object and load its title and content into the editor
  const activePage = pages.find(page => page.id === activePageId);

  if (activePage) {
    pageTitleInput.value = activePage.title;
    editorContent.innerHTML = activePage.content;
  }
  else {
    pageTitleInput.value = '';
    editorContent.innerHTML = '';
  }
}

// Call both functions here to initialize on load
renderPageList();
loadActivePage();


const newPageBtn = document.getElementById('new-page-btn');
newPageBtn.addEventListener('click', (e) => { 
  e.stopPropagation(); // Prevent the click from triggering any other events
  const newPageId = Date.now().toString(); // Use timestamp as a unique ID
  const newPage = {id: newPageId, title: '', content: '', updatedAt: Date.now()};
  pages.push(newPage);
  activePageId = newPageId;
  renderPageList();
  loadActivePage();
  savePages(); // Persist the new page creation
});

pageTitleInput.addEventListener('input', () => {
  const activePage = pages.find(page => page.id === activePageId);
  if (activePage) {
    activePage.title = pageTitleInput.value;
    activePage.updatedAt = Date.now();
    renderPageList(); // Update the page list to reflect the new title
    savePages(); // Persist the title change
  }
});

editorContent.addEventListener('input', () => {
  const activePage = pages.find(page => page.id === activePageId);
  if (activePage) {
    activePage.content = editorContent.innerHTML;
    activePage.updatedAt = Date.now();
    savePages(); // Persist the content change
  }
});

