/* App.jsx */
import React, { useState, useEffect } from 'react';
import './App.css';
import openaiIcon from './greenopenai.jpg';

function App() {
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState(null); 
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [useTextarea, setUseTextarea] = useState(false);
  const [history, setHistory] = useState([""]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const inputRef = React.useRef(null);
  const [abortController, setAbortController] = useState(null);
  const [isNewChat, setIsNewChat] = useState(false); 
  const [isThinking, setIsThinking] = useState(false);
  const [dots, setDots] = useState("");
  const [creatingChat, setCreatingChat] = useState(false);
  const chatContentRef = React.useRef(null);
  const textareaRef = React.useRef(null);
  const [typewriterStates, setTypewriterStates] = useState({}); 
  const [showScrollButton, setShowScrollButton] = useState(false); 
  const [copiedCodeBlocks, setCopiedCodeBlocks] = useState({}); 
  const [isTypewriterActive, setIsTypewriterActive] = useState(false);
  const [currentChatId, setCurrentChatId] = useState(null); 
  const [currentPrompt, setCurrentPrompt] = useState(""); 
  const [currentProvider, setCurrentProvider] = useState(""); 
  const [autoScrollEnabled, setAutoScrollEnabled] = useState(true); 
  const [userScrolledUp, setUserScrolledUp] = useState(false); 
  const [lastScrollHeight, setLastScrollHeight] = useState(0); 
  const [scrollToBottomPressed, setScrollToBottomPressed] = useState(false); 
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); 

  const isAtBottom = () => {
    if (!chatContentRef.current) return true;
    const el = chatContentRef.current;
    return el.scrollHeight - el.scrollTop - el.clientHeight < 10;
  };

  const performAutoScroll = () => {
    if (!chatContentRef.current || (!autoScrollEnabled && !scrollToBottomPressed)) return;
    
    const el = chatContentRef.current;
    el.scrollTop = el.scrollHeight;
  };

  const stopTypewriter = async () => {
    const activeTypewriters = Object.keys(typewriterStates).filter(
      msgId => typewriterStates[msgId].isActive
    );
    
    if (activeTypewriters.length > 0) {
      const activeId = activeTypewriters[0];
      const currentState = typewriterStates[activeId];
      
      setTypewriterStates(prev => ({
        ...prev,
        [activeId]: {
          ...currentState,
          isActive: false
        }
      }));
      
      const partialMessage = currentState.fullText.slice(0, currentState.displayedChars);
      
      try {
        await fetch('http://localhost:5000/api/save-partial-message', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            chat_id: currentChatId,
            prompt: currentPrompt,
            answer: partialMessage,
            provider: currentProvider
          }),
        });
      } catch (err) {
        console.error('Kısmi mesaj kaydetme hatası:', err);
      }
    }
    
    setIsTypewriterActive(false);
    setIsLoading(false);
    setAbortController(null);
    setIsThinking(false);
  };

  const saveCompletedMessage = async (fullMessage) => {
    try {
      await fetch('http://localhost:5000/api/save-partial-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          chat_id: currentChatId,
          prompt: currentPrompt,
          answer: fullMessage,
          provider: currentProvider
        }),
      });
    } catch (err) {
      console.error('Tamamlanan mesaj kaydetme hatası:', err);
    }
  };

const parseAndRenderMessage = (message, messageId, isTypewriting = false) => {
  if (!message) return null;
  
  let displayMessage = message;
  if (isTypewriting && typewriterStates[messageId]) {
    displayMessage = message.slice(0, typewriterStates[messageId].displayedChars);
  }
  
  const parts = [];
  let currentIndex = 0;
  let inCodeBlock = false;
  let codeBlockStart = -1;
  let currentLanguage = '';
  
  const codeStartPatterns = [
    /```(\w+)?\n/g,  
    /```(\w+)?$/g,   
  ];
  
  const lines = displayMessage.split('\n');
  let processedText = '';
  let isInDynamicCodeBlock = false;
  let dynamicCodeLanguage = '';
  let dynamicCodeContent = '';
  let lineIndex = 0;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmedLine = line.trim();
    
    const codeBlockMatch = line.match(/^```(\w+)?/);
    if (codeBlockMatch && !isInDynamicCodeBlock) {
      if (processedText.trim()) {
        parts.push({
          type: 'text',
          content: processedText,
          key: `text-${parts.length}`
        });
        processedText = '';
      }
      
      isInDynamicCodeBlock = true;
      dynamicCodeLanguage = codeBlockMatch[1] || 'kod';
      dynamicCodeContent = '';
      continue;
    }
    
    if (line.match(/^```$/) && isInDynamicCodeBlock) {
      parts.push({
        type: 'code',
        content: dynamicCodeContent,
        language: dynamicCodeLanguage,
        key: `code-${parts.length}`
      });
      
      isInDynamicCodeBlock = false;
      dynamicCodeLanguage = '';
      dynamicCodeContent = '';
      continue;
    }
    
    if (isInDynamicCodeBlock) {
      dynamicCodeContent += (dynamicCodeContent ? '\n' : '') + line;
    } else {
      processedText += (processedText && !processedText.endsWith('\n') ? '\n' : '') + line;
    }
  }
  
  if (processedText.trim()) {
    parts.push({
      type: 'text',
      content: processedText,
      key: `text-${parts.length}`
    });
  }
  
  if (isInDynamicCodeBlock && dynamicCodeContent) {
    parts.push({
      type: 'code',
      content: dynamicCodeContent,
      language: dynamicCodeLanguage,
      key: `code-${parts.length}`,
      isOpen: true 
    });
  }
  
  return (
    <div>
      {parts.map((part) => {
        if (part.type === 'code') {
          const contentHash = part.content.slice(0, 20).replace(/\s/g, ''); 
          const blockId = `${messageId || 'msg_default'}-${part.key}-${contentHash}`;
          const isCopied = copiedCodeBlocks[blockId];
          
          return (
            <div key={part.key} className="code-block">
              <div className="code-header">
                <span>{part.language}</span>
                <button 
                  className="copy-btn"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(part.content);
                      setCopiedCodeBlocks(prev => ({ ...prev, [blockId]: true }));
                      setTimeout(() => {
                        setCopiedCodeBlocks(prev => {
                          const newState = { ...prev };
                          delete newState[blockId];
                          return newState;
                        });
                      }, 5000);
                    } catch (err) {
                      console.error('Kopyalama başarısız:', err);
                    }
                  }}
                  title={isCopied ? "Kopyalandı!" : "Kopyala"}
                >
                  {isCopied ? "✅ Kopyalandı" : "📋 Kopyala"}
                </button>
              </div>
              <pre><code>{part.content}</code></pre>
            </div>
          );
        } else {
          return (
            <span key={part.key} style={{ whiteSpace: 'pre-wrap' }}>
              {renderTextWithMarkdown(part.content)}
            </span>
          );
        }
      })}
    </div>
  );
};
  const renderTextWithMarkdown = (text) => {
    if (!text) return text;
    
    const lines = text.split('\n');
    
    return lines.map((line, lineIndex) => {
      const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
      if (headingMatch) {
        const level = headingMatch[1].length;
        const headingText = headingMatch[2];
        const HeadingTag = `h${level}`;
        
        return (
          <div key={lineIndex}>
            <HeadingTag className={`heading-${level}`}>
              {renderBoldText(headingText)}
            </HeadingTag>
          </div>
        );
      }
      
      return (
        <div key={lineIndex}>
          {renderBoldText(line)}
        </div>
      );
    });
  };

  const renderBoldText = (text) => {
    if (!text) return text;
    
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        const boldText = part.slice(2, -2);
        return <strong key={index}>{boldText}</strong>;
      }
      return part;
    });
  };

  const detectCodeBlocks = (text) => {
    if (!text) return false;
    
    const codeIndicators = [
      /function\s+\w+\s*\(/,           
      /\w+\s*=\s*function/,           
      /\w+\s*=>\s*{/,                 
      /import\s+.*from/,              
      /export\s+(default\s+)?/,       
      /class\s+\w+/,                  
      /if\s*\([^)]+\)\s*{/,          
      /for\s*\([^)]*\)\s*{/,         
      /while\s*\([^)]+\)\s*{/,       
      /const\s+\w+\s*=/,             
      /let\s+\w+\s*=/,               
      /var\s+\w+\s*=/,               
      /console\.(log|error|warn)/,    
      /document\.(get|query)/,        
      /window\./,                     
      /setTimeout|setInterval/,       
      /addEventListener/,             
      /async\s+function|await/,       
      /try\s*{[\s\S]*catch/,         
      /<\w+.*>.*<\/\w+>/,            
      /\w+\s*{\s*\w+:\s*.+}/,        
      /SELECT\s+.*FROM|INSERT\s+INTO|UPDATE\s+.*SET/i,
    ];
    
    let codePatternCount = 0;
    for (const pattern of codeIndicators) {
      if (pattern.test(text)) {
        codePatternCount++;
      }
    }
    
    return codePatternCount >= 2;
  };

  const renderUserMessage = (message) => {
    if (detectCodeBlocks(message)) {
      return (
        <div className="code-block">
          <div className="code-header">
            <span>Kod</span>
            <button 
              className="copy-btn"
              onClick={() => navigator.clipboard.writeText(message)}
              title="Kopyala"
            >
              📋
            </button>
          </div>
          <pre><code>{message}</code></pre>
        </div>
      );
    }
    return <span style={{ whiteSpace: 'pre-wrap' }}>{message}</span>;
  };

  const scrollToBottom = () => {
    if (!chatContentRef.current) return;

    chatContentRef.current.scrollTo({
      top: chatContentRef.current.scrollHeight,
      behavior: 'smooth',
    });
    
    setAutoScrollEnabled(true);
    setUserScrolledUp(false);
    setScrollToBottomPressed(true); 
    
    setTimeout(() => {
      setScrollToBottomPressed(false);
    }, 1000);
  };

  const resetHistory = () => {
    setHistory([""]);
    setHistoryIndex(0);
  };

const fetchChats = () => {
  fetch('http://localhost:5000/api/chats')
    .then((res) => res.json())
    .then((data) => {
      setChats((prev) => {
        const newChats = prev.filter(c => !data.find(d => d.chat_id === c.chat_id));
        return [...newChats, ...data];
      });
    })
    .catch((err) => console.error('Error fetching chats:', err));
};

  const fetchMessages = (chatId) => {
    if (!chatId || isNewChat) return; 
    fetch(`http://localhost:5000/api/chat/${chatId}`)
      .then((res) => res.json())
      .then((data) => setMessages(data))
      .catch((err) => console.error('Error fetching messages:', err));
  };

  useEffect(() => {
    if (chatContentRef.current && messages && messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.answer === null) {
        chatContentRef.current.scrollTop = chatContentRef.current.scrollHeight;
        setAutoScrollEnabled(true);
        setUserScrolledUp(false);
      }
    }
  }, [messages]);

  useEffect(() => {
  if (!chatContentRef.current) return;

  let isObserving = true;
  let lastScrollTop = chatContentRef.current.scrollTop;

  const resizeObserver = new ResizeObserver(() => {
    if (!isObserving || !chatContentRef.current) return;
    
    const el = chatContentRef.current;
    const currentScrollTop = el.scrollTop;
    
    if (Math.abs(currentScrollTop - lastScrollTop) > 5 && !scrollToBottomPressed) {
      const isNearBottom = el.scrollHeight - currentScrollTop - el.clientHeight < 50;
      if (!isNearBottom) {
        setUserScrolledUp(true);
        setAutoScrollEnabled(false);
        lastScrollTop = currentScrollTop;
        return;
      }
    }
    
    if ((autoScrollEnabled || scrollToBottomPressed) && (isTypewriterActive || scrollToBottomPressed)) {
      const wasAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 50;
      
      if (wasAtBottom || scrollToBottomPressed || autoScrollEnabled) {
        requestAnimationFrame(() => {
          if (chatContentRef.current && isObserving) {
            chatContentRef.current.scrollTop = chatContentRef.current.scrollHeight;
            lastScrollTop = chatContentRef.current.scrollTop;
          }
        });
      }
    }
  });

  const observer = new MutationObserver(() => {
    if (!isObserving || !chatContentRef.current) return;
    
    const el = chatContentRef.current;
    const currentScrollTop = el.scrollTop;
    
    if (Math.abs(currentScrollTop - lastScrollTop) > 5 && !scrollToBottomPressed) {
      const isNearBottom = el.scrollHeight - currentScrollTop - el.clientHeight < 50;
      if (!isNearBottom) {
        setUserScrolledUp(true);
        setAutoScrollEnabled(false);
        lastScrollTop = currentScrollTop;
        return;
      }
    }
    
    if ((autoScrollEnabled || scrollToBottomPressed) && (isTypewriterActive || scrollToBottomPressed)) {
      const wasAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 50;
      
      if (wasAtBottom || scrollToBottomPressed || autoScrollEnabled) {
        requestAnimationFrame(() => {
          if (chatContentRef.current && isObserving) {
            chatContentRef.current.scrollTop = chatContentRef.current.scrollHeight;
            lastScrollTop = chatContentRef.current.scrollTop;
          }
        });
      }
    }
  });

  if (chatContentRef.current) {
    resizeObserver.observe(chatContentRef.current);
    observer.observe(chatContentRef.current, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['style', 'class']
    });
    
    lastScrollTop = chatContentRef.current.scrollTop;
  }

  const intervalId = setInterval(() => {
    if (!isObserving || !chatContentRef.current) return;
    
    const el = chatContentRef.current;
    const currentScrollTop = el.scrollTop;
    
    if (Math.abs(currentScrollTop - lastScrollTop) > 5 && !scrollToBottomPressed) {
      const isNearBottom = el.scrollHeight - currentScrollTop - el.clientHeight < 50;
      if (!isNearBottom) {
        setUserScrolledUp(true);
        setAutoScrollEnabled(false);
        lastScrollTop = currentScrollTop;
        return;
      }
    }
    
    if ((autoScrollEnabled || scrollToBottomPressed) && isTypewriterActive) {
      const currentScrollHeight = el.scrollHeight;
      
      if (currentScrollHeight !== lastScrollHeight || scrollToBottomPressed) {
        const wasAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 50;
        if (wasAtBottom || scrollToBottomPressed || autoScrollEnabled) {
          requestAnimationFrame(() => {
            if (chatContentRef.current && isObserving) {
              chatContentRef.current.scrollTop = chatContentRef.current.scrollHeight;
              lastScrollTop = chatContentRef.current.scrollTop;
            }
          });
        }
        setLastScrollHeight(currentScrollHeight);
      }
    }
  }, 30); 

  return () => {
    isObserving = false;
    resizeObserver.disconnect();
    observer.disconnect();
    clearInterval(intervalId);
  };
}, [isTypewriterActive, autoScrollEnabled, lastScrollHeight, scrollToBottomPressed]);

  useEffect(() => {
    if (useTextarea && inputRef.current) {
      inputRef.current.focus();
      const len = inputValue.length;
      inputRef.current.setSelectionRange(len, len);
    }
  }, [useTextarea]);

  useEffect(() => {
  if (useTextarea && textareaRef.current) {
    textareaRef.current.style.height = "auto";
    textareaRef.current.style.height = textareaRef.current.scrollHeight + "px";
  }
}, [useTextarea, inputValue]);

  function measureTextWidth(text, style) {
    const canvas = measureTextWidth.canvas || (measureTextWidth.canvas = document.createElement("canvas"));
    const context = canvas.getContext("2d");
    const font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    context.font = font;
    return context.measureText(text).width;
  }

  useEffect(() => {
  if (!isThinking) return;

  const interval = setInterval(() => {
    setDots(prev => (prev.length < 3 ? prev + "." : ""));
  }, 500);

  return () => clearInterval(interval);
}, [isThinking]);

  useEffect(() => {
  const activeTypewriters = Object.keys(typewriterStates).filter(
    msgId => typewriterStates[msgId].isActive
  );
  
  setIsTypewriterActive(activeTypewriters.length > 0);
  
  if (activeTypewriters.length === 0) return;
  
  const interval = setInterval(() => {
    setTypewriterStates(prev => {
      const newStates = { ...prev };
      let hasActiveTypewriter = false;
      
      activeTypewriters.forEach(msgId => {
        const state = newStates[msgId];
        if (state && state.isActive && state.displayedChars < state.fullText.length) {
          const charsToAdd = Math.random() < 0.3 ? 2 : Math.random() < 0.6 ? 3 : Math.random() < 0.8 ? 4 : 5;
          const newDisplayedChars = Math.min(
            state.displayedChars + charsToAdd, 
            state.fullText.length
          );
          
          newStates[msgId] = {
            ...state,
            displayedChars: newDisplayedChars
          };
          hasActiveTypewriter = true;

          setTimeout(() => {
            if ((autoScrollEnabled || scrollToBottomPressed) && chatContentRef.current) {
              const el = chatContentRef.current;
              const wasAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 50;
              if (wasAtBottom || scrollToBottomPressed) {
                el.scrollTop = el.scrollHeight;
                setTimeout(() => {
                  if (chatContentRef.current) {
                    chatContentRef.current.scrollTop = chatContentRef.current.scrollHeight;
                  }
                }, 5);
              }
            }
          }, 0);
          
        } else if (state && state.isActive) {
          newStates[msgId] = {
            ...state,
            isActive: false
          };
          
          if (currentChatId && currentPrompt && state.fullText) {
            saveCompletedMessage(state.fullText);
          }
        }
      });
      
      if (!hasActiveTypewriter) {
        setIsTypewriterActive(false);
        setIsLoading(false);
        setAbortController(null);
        setIsThinking(false);
      }
      
      return newStates;
    });
  }, 20);
  
  return () => clearInterval(interval);
}, [typewriterStates, currentChatId, currentPrompt, currentProvider, autoScrollEnabled, scrollToBottomPressed]);

  useEffect(() => {
    fetchChats();
    const intervalId = setInterval(fetchChats, 5000);
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    fetchMessages(selectedChat);
  }, [selectedChat]);

  useEffect(() => {
    if (openDropdownId !== null) {
      const handleClick = (event) => {
        if (
          !event.target.classList.contains('chat-menu-dots') &&
          !event.target.classList.contains('chat-dropdown') &&
          !event.target.classList.contains('chat-dropdown-item')
        ) {
          setOpenDropdownId(null);
        }
      };
      document.addEventListener('mousedown', handleClick);
      return () => document.removeEventListener('mousedown', handleClick);
    }
  }, [openDropdownId]);

  const handleSelectChat = (chatId) => {
    setSelectedChat(chatId);
    setIsNewChat(false); 
    
    setAutoScrollEnabled(true);
    setUserScrolledUp(false);
    setScrollToBottomPressed(false); 
    setTimeout(() => {
      if (chatContentRef.current) {
        chatContentRef.current.scrollTop = chatContentRef.current.scrollHeight;
      }
    }, 100);
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    setAutoScrollEnabled(true);
    setUserScrolledUp(false);
    setScrollToBottomPressed(false); 
    
    if (chatContentRef.current) {
      const el = chatContentRef.current;
      el.scrollTop = el.scrollHeight;
    }

    let chatId = selectedChat;
    const userMessage = inputValue.trim();

    if (!chatId) {
      if (creatingChat) return; 
      setCreatingChat(true);
      try {
        const res = await fetch('http://localhost:5000/api/create-chat', {
          method: 'POST',
        });
        const data = await res.json();
        chatId = data.chat_id;

        setChats((prev) => [
          {
            chat_id: chatId,
            title: userMessage,
            earliest_created_at: new Date().toISOString(),
          },
          ...prev,
        ]);
        setSelectedChat(chatId);
        setIsNewChat(true); 
      } catch (err) {
        console.error("Chat oluşturulamadı:", err);
        setCreatingChat(false);
        return;
      }
      setCreatingChat(false); 
    }

    setCurrentChatId(chatId);
    setCurrentPrompt(userMessage);

    setInputValue("");
    setUseTextarea(false);    
    setIsThinking(true);

    setMessages((prev) => (prev ? [...prev, { message: userMessage, answer: null, local: true }] : [{ message: userMessage, answer: null, local: true }]));

    setTimeout(() => {
      if (chatContentRef.current) {
        chatContentRef.current.scrollTop = chatContentRef.current.scrollHeight;
      }
    }, 50);

    const controller = new AbortController();
    setAbortController(controller);
    setIsLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/ask-gpt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: userMessage, chat_id: chatId }),
        signal: controller.signal
      });

      const data = await res.json();

      // Provider'ı kaydet
      setCurrentProvider(data.gpt);

      const messageId = `msg_${Date.now()}_${Math.random()}`;
      
      setTypewriterStates(prev => ({
        ...prev,
        [messageId]: {
          fullText: data.answer,
          displayedChars: 0,
          isActive: true
        }
      }));

      setMessages((prev) => {
        if (!prev) return [{ message: userMessage, answer: data.answer, gpt: data.gpt, local: false, messageId }];
        const updated = [...prev];
        const idx = updated.findIndex(m => m.local && m.answer === null && m.message === userMessage);
        if (idx !== -1) {
          updated[idx] = { ...updated[idx], answer: data.answer, gpt: data.gpt, local: false, messageId };
        }
        return updated;
      });

      setIsNewChat(false);

    } catch (err) {
      const text = err.name === "AbortError" ? "❌ İstek iptal edildi ❌" : "Bir hata oluştu.";
      setMessages((prev) => {
        if (!prev) return [{ message: userMessage, answer: text, local: false }];
        const updated = [...prev];
        const idx = updated.findIndex(m => m.local && m.answer === null && m.message === userMessage);
        if (idx !== -1) {
          updated[idx] = { ...updated[idx], answer: text, local: false };
        }
        return updated;
      });
      
      setIsLoading(false);
      setAbortController(null);
      setIsThinking(false);
      setIsTypewriterActive(false);
    }
  };

  const handleCancelRequest = () => {
    if (isTypewriterActive) {
      stopTypewriter(); 
    } else if (abortController) {
      abortController.abort(); 
      setIsLoading(false);
      setAbortController(null);
      setIsThinking(false);
    }
  };

  const handleDeleteChat = async (chatId) => {
    if (!chatId) return;
    try {
      const res = await fetch(`http://localhost:5000/api/delete-chat/${chatId}`, {
        method: 'DELETE',
      });
      const data = await res.json();

      if (data.success) {
        setChats((prev) => prev.filter(chat => chat.chat_id !== chatId));
        if (selectedChat === chatId) {
          setSelectedChat(null);
          setMessages(null);
        }
        setOpenDropdownId(null);
      } else {
        console.error("Silme hatası:", data.error);
      }
    } catch (err) {
      console.error("Silme hatası:", err);
    }
  };

const handleScroll = (e) => {
  const el = e.target;
  const currentIsAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 40;

  setShowScrollButton(!currentIsAtBottom);

  const scrollDifference = el.scrollHeight - el.scrollTop - el.clientHeight;
  
  if (scrollDifference > 20) { 
    setUserScrolledUp(true);
    setAutoScrollEnabled(false);
    setScrollToBottomPressed(false);
  }

  if (currentIsAtBottom && userScrolledUp) {
    setUserScrolledUp(false);
    setAutoScrollEnabled(true);
  }
};

  return (
    <div className="app">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)}></div>
      )}
      <div className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header"><strong>CHAT WITH GPTS</strong></div>
        <div className="chat-list">
          <div
  className={`chat-item ${selectedChat === null ? 'active' : ''}`}
  onClick={() => {
    setSelectedChat(null);
    setIsNewChat(true); 
    setMessages([]);     
    resetHistory(); 
    setAutoScrollEnabled(true);
    setUserScrolledUp(false);
    setScrollToBottomPressed(false);
    setIsSidebarOpen(false);
  }}
  style={{ padding:"15px" }}
>
  <div className="new-chat">
  <div className="chat-icon">+</div>
  <div className="chat-info">Yeni bir sohbet başlat</div>
</div>
</div>
          {chats.map((chat) => (
  <div
    key={chat.chat_id}
    className={`chat-item ${selectedChat === chat.chat_id ? 'active' : ''}`}
    onClick={() => { handleSelectChat(chat.chat_id); setIsSidebarOpen(false); }}
  >
    <div className="chat-icon">💬</div>
    <div className="chat-details">
      <div className="chat-title">
        {chat.title}
      </div>
      <div className="chat-date-time">
        {new Date(chat.earliest_created_at).toLocaleString('tr-TR', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        }).replace(/\./g, '/')}
      </div>
    </div>
    <button
      className="chat-menu-dots"
      onClick={e => {
        e.stopPropagation();
        setOpenDropdownId(openDropdownId === chat.chat_id ? null : chat.chat_id);
      }}
      tabIndex={0}
      aria-label="Sohbet menüsü"
    >
      ⋮
    </button>
    {openDropdownId === chat.chat_id && (
      <div className="chat-dropdown" onClick={e => e.stopPropagation()}>
        <div className="chat-dropdown-item" onClick={() => handleDeleteChat(chat.chat_id)}>Sil</div>
        <div className="chat-dropdown-item" onClick={() => setOpenDropdownId(null)}>Kapat</div>
      </div>
    )}
  </div>
))}
        </div>
      </div>

      <div className="main-chat">
        <div className="chat-header">
          <button className="mobile-menu-btn" onClick={() => setIsSidebarOpen(true)}>
            ☰
          </button>
          <span>{selectedChat ? `Sohbet ID: ${selectedChat}` : 'Yeni Sohbet'}</span>
        </div>

        <div className="chat-content" ref={chatContentRef} onScroll={handleScroll}>
          {selectedChat ? (
            messages === null ? (
              <p>Yükleniyor...</p>
            ) : messages.length > 0 ? (
              messages.map((msg, i) => (
                <div key={i} className="message-block">
                  <div className="gpt-message">
                    <p>
                      <strong>Siz:</strong><br />
                      {renderUserMessage(msg.message)}
                    </p>
                  </div>
                  <div className="gpt-response">
                    <img src={openaiIcon} alt="openai.png" style={{ alignSelf: 'flex-start' }} />
                    <div>
                      <strong>GPT {msg.gpt ? `- ${msg.gpt}` : '-'}</strong>
                      <br />
                      {isThinking && !msg.answer ? (
                        <span>Düşünüyor{dots}</span>
                      ) : (
                        parseAndRenderMessage(msg.answer, msg.messageId, !!typewriterStates[msg.messageId]?.isActive)
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              !isNewChat && <p>Mesaj yok.</p>
            )
          ) : (
            <div className="gpt-response">
              <img src={openaiIcon} alt="openai.png" style={{ alignSelf: 'flex-start' }} />
              <p><strong>Merhaba! Bugün size nasıl yardımcı olabilirim?</strong></p>
            </div>
          )}
        </div>
        
        {/* Scroll to bottom button */}
        {showScrollButton && (
          <button 
            className="scroll-to-bottom-btn"
            onClick={scrollToBottom}
            title="En aşağıya git"
          >
            ↓
          </button>
        )}
        
        <div className="chat-input">
  {(useTextarea || inputValue.includes('\n')) ? (
    <textarea className='input-textarea'
    defaultValue={inputValue}
    ref={el => {
    inputRef.current = el;
    textareaRef.current = el; 
  }}
    placeholder="Bir mesaj yaz..."
    value={inputValue}
    autoFocus
    onChange={(e) => {
  const val = e.target.value;
  setInputValue(val);
  e.target.style.height = "auto";
  e.target.style.height = e.target.scrollHeight + "px";
  const newHistory = history.slice(0, historyIndex + 1);
  setHistory([...newHistory, val]);
  setHistoryIndex(newHistory.length);

  if (val === "") {
    setUseTextarea(false);
    setTimeout(() => inputRef.current.focus(), 0);
  }
}}
      onKeyDown={(e) => {
  if (e.ctrlKey && e.key === 'z') {
    e.preventDefault();
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      const newValue = history[newIndex];
      setInputValue(newValue);

      if (newValue === "" && useTextarea) {
        setUseTextarea(false);
        setTimeout(() => inputRef.current.focus(), 0);
      }

      setTimeout(() => inputRef.current.setSelectionRange(newValue.length, newValue.length), 0);
    }
    return;
  }

  if (e.ctrlKey && e.key === 'y') {
    e.preventDefault();
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      const newValue = history[newIndex];
      setInputValue(newValue);
      setTimeout(() => inputRef.current.setSelectionRange(newValue.length, newValue.length), 0);
    }
    return;
  }

  if (e.key === 'Enter' && e.shiftKey) {
    e.preventDefault();
    const cursorPos = e.target.selectionStart;
    const currentValue = e.target.value; 
    const newValue = currentValue.slice(0, cursorPos) + '\n' + currentValue.slice(cursorPos);
    setInputValue(newValue);
    setTimeout(() => {
      e.target.selectionStart = e.target.selectionEnd = cursorPos + 1;
      e.target.scrollTop = e.target.scrollHeight;
    }, 0);
  } 
  else if (e.key === 'Enter') {
    e.preventDefault();
    handleSendMessage(); 
    setUseTextarea(false); 
  }
}}
    />
  ) : (
    <input
  ref={inputRef}
  type="text"
  placeholder="Bir mesaj yaz..."
  value={inputValue}
  onChange={(e) => {
    setInputValue(e.target.value);

    const inputElem = e.target;
    const style = getComputedStyle(inputElem);
    const textWidth = measureTextWidth(e.target.value, style);
    const maxWidth = inputElem.clientWidth - parseInt(style.paddingLeft) - parseInt(style.paddingRight);
    if (textWidth > maxWidth) setUseTextarea(true);
  }}
  onKeyDown={(e) => {
    if (e.ctrlKey && e.key === 'z') { 
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        const newValue = history[newIndex] || ""; 
        setInputValue(newValue);

        if (newValue === "") {
          setUseTextarea(false);
          setTimeout(() => inputRef.current.focus(), 0);
        }
        setTimeout(() => inputRef.current.setSelectionRange(newValue.length, newValue.length), 0);
      }
      return;
    }
    if (e.ctrlKey && e.key === 'y') { 
      e.preventDefault();
      if (historyIndex < history.length - 1) {
        const newIndex = historyIndex + 1;
        setHistoryIndex(newIndex);
        const newValue = history[newIndex];
        setInputValue(newValue);
        setTimeout(() => inputRef.current.setSelectionRange(newValue.length, newValue.length), 0);
      }
      return;
    }
    if (e.key === 'Enter' && e.shiftKey) {
      e.preventDefault(); 
      setUseTextarea(true);
      
      const cursorPos = e.target.selectionStart;
      const currentValue = e.target.value; 
      
      const newValue = currentValue.slice(0, cursorPos) + '\n' + currentValue.slice(cursorPos);
      
      setInputValue(newValue);
      
      setTimeout(() => {
        if (inputRef.current) {
          const newCursorPos = cursorPos + 1; 
          inputRef.current.setSelectionRange(newCursorPos, newCursorPos);
          inputRef.current.focus();
        }
      }, 0);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handleSendMessage();
    }
  }}
  onPaste={(e) => {
    e.preventDefault();
    const inputElem = e.target;
    const clipboardData = e.clipboardData.getData("text");
    const start = inputElem.selectionStart;
    const end = inputElem.selectionEnd;

    const currentInputValue = inputElem.value;
    
    const newValue = currentInputValue.substring(0, start) + clipboardData + currentInputValue.substring(end);
    const newCursorPos = start + clipboardData.length;
    
    inputElem.value = newValue;
    inputElem.setSelectionRange(newCursorPos, newCursorPos);
    
    setInputValue(newValue);
    setUseTextarea(newValue.includes('\n') || measureTextWidth(newValue, getComputedStyle(inputElem)) > inputElem.clientWidth);
    
    const newHistory = history.slice(0, historyIndex + 1);
    setHistory([...newHistory, newValue]);
    setHistoryIndex(newHistory.length);
  }}
/>

  )}

  <button onClick={isLoading ? handleCancelRequest : handleSendMessage}>
    {isLoading ? '■' : 'Gönder'}
  </button>
</div>
      </div>
    </div>
  );
}

export default App;