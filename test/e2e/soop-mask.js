() => {
  // Names are masked before a capture goes anywhere: in the text and in the attributes. A name
  // quoted inside a message (`@name`) is the viewer's own words, masked as well.
  const chat = document.querySelector('#chatbox');
  const names = new Set([...chat.querySelectorAll('[user_nick]')].map((b) => b.getAttribute('user_nick')).filter(Boolean));
  const hide = (t) => {
    for (const n of names) t = t.split(n).join('***');
    return t.replace(/@\S+/g, '@***').replace(/\S+님/g, '***님');
  };
  for (const b of chat.querySelectorAll('[user_nick], [user_id]')) {
    if (b.hasAttribute('user_nick')) b.setAttribute('user_nick', '***');
    if (b.hasAttribute('user_id')) b.setAttribute('user_id', '***');
  }
  const walk = document.createTreeWalker(chat, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const next = hide(n.nodeValue);
    if (next !== n.nodeValue) n.nodeValue = next;
  }
  // The month's top givers, above the chat.
  for (const e of chat.querySelectorAll('.rank_name .current, .rank_name:not(:has(.current))')) e.textContent = '***';
  for (const i of chat.querySelectorAll('.thumb img')) i.removeAttribute('src');
}
