
import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleGenAI, Chat, FunctionDeclaration, Type } from "@google/genai";
import MessageCircleIcon from './icons/MessageCircleIcon';
import SendIcon from './icons/SendIcon';
import XIcon from './icons/XIcon';
import PaperclipIcon from './icons/PaperclipIcon';
import { mockOrders } from '../data/mockData';
import { Product, ChatMessage, ChatMessageContent } from '../types';
import { useCart } from '../hooks/useCart';
import { useProducts } from '../hooks/useProducts'; // Use live products

const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Hooks for actions
  const { addToCart, cartItems } = useCart();
  const { products } = useProducts(); // Live product list
  const navigate = useNavigate();
  
  // AI Client State
  const [chatSession, setChatSession] = useState<Chat | null>(null);

  // --- Tools / Capabilities Definitions ---
  
  const addToCartTool: FunctionDeclaration = {
    name: "addToCart",
    description: "Add a product to the shopping cart. Use this when the user explicitly wants to buy or add an item.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        productId: { type: Type.NUMBER, description: "The numeric ID of the product to add." },
        quantity: { type: Type.NUMBER, description: "Quantity to add (default 1)." },
        color: { type: Type.STRING, description: "Selected color (optional)." },
        size: { type: Type.STRING, description: "Selected size (optional)." }
      },
      required: ["productId"]
    }
  };

  const navigateTool: FunctionDeclaration = {
    name: "navigateToPage",
    description: "Navigate the user to a specific page (e.g., checkout, home, cart).",
    parameters: {
      type: Type.OBJECT,
      properties: {
        path: { type: Type.STRING, description: "The route path (e.g., '/checkout', '/cart', '/')." }
      },
      required: ["path"]
    }
  };

  const searchProductsTool: FunctionDeclaration = {
    name: "searchProducts",
    description: "Search and display products based on a query.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: { type: Type.STRING, description: "The search keyword (e.g., 'watch', 'shirt')." }
      },
      required: ["query"]
    }
  };

  const trackOrderTool: FunctionDeclaration = {
      name: "trackOrderStatus",
      description: "Get the status of an order using the Order ID.",
      parameters: {
          type: Type.OBJECT,
          properties: {
              orderId: { type: Type.STRING, description: "The Order ID (e.g., SOM-76192)."}
          },
          required: ["orderId"]
      }
  };

  const getCartContentsTool: FunctionDeclaration = {
      name: "getCartContents",
      description: "Get the list of items currently in the user's cart.",
      parameters: {
          type: Type.OBJECT,
          properties: {},
      }
  };

  // --- System Instruction (The Brain) ---
  // Re-evaluate instructions whenever products change
  useEffect(() => {
      setChatSession(null); // Force re-init with new data
  }, [products.length]);

  const getSystemInstruction = () => {
    // Filter only published products for the bot
    const liveProducts = products.filter(p => p.status === 'Published');
    const productCatalog = liveProducts.map(p => 
      `ID: ${p.id}, Name: ${p.name_en} (BN: ${p.name_bn}), Price: ${p.price}, Stock: ${p.stock}, \
Colors: ${Array.from(new Set(p.variants.map(v=>v.options.Color).filter(Boolean))).join(',')}, \
Sizes: ${Array.from(new Set(p.variants.map(v=>v.options.Size).filter(Boolean))).join(',')}`
    ).join('\n');

    return `
      You are SIARA, the intelligent AI assistant for SOMAHAR, a premium fashion & lifestyle e-commerce store in Bangladesh.
      Your goal is to help users find products, buy items, check orders, and answer questions.

      STORE KNOWLEDGE:
      - Name: SOMAHAR
      - Shipping: 60 Tk (Inside Dhaka, 1-2 days), 120 Tk (Outside Dhaka, 3-5 days). Free shipping on orders over 2000 Tk.
      - Returns: 7-day easy return policy for unused items.
      - Payments: Cash on Delivery (COD), bKash, Nagad, Rocket.
      - Contact: contact@somahar.com, +8801712345678 (9 AM - 6 PM).

      YOUR CAPABILITIES (TOOLS):
      1. **addToCart(productId, quantity, color, size)**: Add items to cart. If user says "Buy [Product]", use this. If options (color/size) are ambiguous, pick the most common or first available, or ask.
      2. **navigateToPage(path)**: Move user to '/cart', '/checkout', '/wishlist', '/login', etc.
         - IMPORTANT: If user says "Buy Now" or "Checkout", first 'addToCart' (if item specified) then 'navigateToPage' to '/checkout'.
      3. **searchProducts(query)**: Show product carousel.
      4. **trackOrderStatus(orderId)**: Check status.
      5. **getCartContents()**: Check what is in the cart.

      PRODUCT CATALOG (ID is crucial for addToCart):
      ${productCatalog}

      BEHAVIOR:
      - Be polite, professional, and helpful.
      - Use emojis occasionally 😊.
      - Reply in the user's language (Bangla/English/Banglish) automatically.
      - Keep answers concise.
    `;
  };

  // Initialize AI
  useEffect(() => {
    if (isOpen && !chatSession) {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || 'YOUR_API_KEY_HERE' });
        
        const chat = ai.chats.create({
          model: 'gemini-2.5-flash',
          config: {
            systemInstruction: getSystemInstruction(),
            temperature: 0.7,
            tools: [{ functionDeclarations: [addToCartTool, navigateTool, searchProductsTool, trackOrderTool, getCartContentsTool] }],
          },
        });
        
        setChatSession(chat);

        if (messages.length === 0) {
           setMessages([{
             id: 1, 
             sender: 'bot', 
             timestamp: new Date().toLocaleTimeString(), 
             content: { type: 'text', text: 'Hi! I am SIARA. I can check stock, track orders, or help you buy items directly! How can I help? 😊' } 
           }]);
        }
      } catch (error) {
        console.error("Failed to initialize AI", error);
      }
    }
  }, [isOpen, chatSession, messages.length, products]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages, isTyping]);

  const addMessage = (sender: 'bot' | 'user', content: ChatMessageContent) => {
    const newMessage: ChatMessage = {
      id: Date.now() + Math.random(),
      sender,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      content,
    };
    setMessages(prev => [...prev, newMessage]);
  };

  // --- Action Execution Logic ---

  const executeFunction = async (name: string, args: any) => {
      console.log(`Bot executing: ${name}`, args);
      
      if (name === 'addToCart') {
          const product = products.find(p => p.id === args.productId);
          if (product) {
              const qty = args.quantity || 1;
              // Smart variant selection
              const variant = product.variants[0];
              const size = args.size || (variant?.options?.Size);
              const color = args.color || (variant?.options?.Color);
              
              addToCart(product, qty, size, color);
              return { result: `Successfully added ${product.name_en} (${size || ''} ${color || ''}) to cart.` };
          } else {
              return { result: "Product ID not found." };
          }
      }

      if (name === 'navigateToPage') {
          navigate(args.path);
          return { result: `Navigated user to ${args.path}` };
      }

      if (name === 'getCartContents') {
          if (cartItems.length === 0) return { result: "Cart is empty." };
          const summary = cartItems.map(i => `${i.quantity}x ${i.name}`).join(', ');
          return { result: `Cart has: ${summary}. Total: ${cartItems.length} items.` };
      }

      if (name === 'searchProducts') {
          const query = args.query.toLowerCase();
          const results = products.filter(p => 
              p.status === 'Published' && (
              p.name_en.toLowerCase().includes(query) || 
              p.category.toLowerCase().includes(query))
          ).slice(0, 5);
          
          if (results.length > 0) {
              addMessage('bot', { type: 'product-carousel', products: results });
              return { result: `Shown ${results.length} products to user.` };
          }
          return { result: "No products found." };
      }

      if (name === 'trackOrderStatus') {
          const order = mockOrders.find(o => o.id === args.orderId);
          if (order) {
              return { result: `Order ${order.id} is currently ${order.status}. Total: ${order.total}.` };
          }
          return { result: "Order ID not found." };
      }

      return { result: "Function not implemented." };
  };

  const handleUserMessage = async (text: string) => {
    if (text.trim() === '') return;
    
    addMessage('user', { type: 'text', text: text });
    setInputValue('');
    setIsTyping(true);

    try {
        if (chatSession) {
            let result = await chatSession.sendMessage({ message: text });
            
            // Handle Function Calls Loop
            while (result.functionCalls && result.functionCalls.length > 0) {
                const responseParts = [];
                
                for (const call of result.functionCalls) {
                    const executionResult = await executeFunction(call.name, call.args);
                    responseParts.push({
                        functionResponse: {
                            name: call.name,
                            response: executionResult,
                            id: call.id
                        }
                    });
                }

                // Send results back to Gemini to generate the final response
                result = await chatSession.sendMessage({ message: responseParts });
            }

            // Final Text Response
            if (result.text) {
                addMessage('bot', { type: 'text', text: result.text });
            }
        }
    } catch (error) {
        console.error("AI Error:", error);
        addMessage('bot', { type: 'text', text: "Sorry, I am having trouble connecting to the server. Please try again." });
    } finally {
        setIsTyping(false);
    }
  };
  
  const renderMessageContent = (content: ChatMessageContent) => {
      switch (content.type) {
          case 'text':
              return <p className="whitespace-pre-wrap">{content.text}</p>;
          case 'product-carousel':
              return (
                  <div className="w-64 -mx-1 mt-2">
                      <div className="flex overflow-x-auto snap-x snap-mandatory scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-200 pb-2">
                      {content.products.map(p => (
                          <div key={p.id} className="snap-center flex-shrink-0 w-48 mr-2 ml-1">
                               <Link to={`/product/${p.id}`} target="_blank" className="block border rounded-lg overflow-hidden bg-white dark:bg-gray-800 dark:border-gray-600 shadow-sm hover:shadow-md transition">
                                  <img src={p.images[0]} alt={p.name_en} className="h-28 w-full object-cover"/>
                                  <div className="p-2">
                                      <p className="text-xs font-semibold truncate text-gray-800 dark:text-gray-200">{p.name_en}</p>
                                      <p className="text-xs text-primary-600 dark:text-primary-400 font-bold">৳{p.price}</p>
                                  </div>
                              </Link>
                          </div>
                      ))}
                      </div>
                  </div>
              );
          default:
              return null;
      }
  }

  return (
    <>
      <div className={`fixed bottom-6 right-6 z-[60] transition-all duration-300 ${isOpen ? 'opacity-0 scale-90 pointer-events-none' : 'opacity-100 scale-100'}`}>
        <button
          onClick={() => setIsOpen(true)}
          className="bg-primary-600 text-white rounded-full p-4 shadow-xl hover:bg-primary-700 transition-transform hover:scale-110 flex items-center justify-center relative"
        >
          <MessageCircleIcon className="w-8 h-8" />
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
          </span>
        </button>
      </div>

      <div className={`fixed bottom-6 right-6 w-[90vw] md:w-[380px] h-[75vh] max-h-[600px] bg-white dark:bg-gray-800 rounded-2xl shadow-2xl flex flex-col transition-all duration-300 origin-bottom-right z-[60] border border-gray-200 dark:border-gray-700 ${isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-90 pointer-events-none'}`}>
        
        {/* Header */}
        <div className="flex justify-between items-center p-4 bg-primary-600 text-white rounded-t-2xl shadow-md">
          <div className="flex items-center gap-3">
             <div className="relative">
                <img src="https://i.ibb.co/n6K1ssW/siara-avatar.png" alt="SIARA" className="w-10 h-10 rounded-full border-2 border-white bg-white p-0.5"/>
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-white rounded-full"></span>
             </div>
             <div>
                 <h3 className="font-bold text-lg leading-none">SIARA</h3>
                 <p className="text-xs opacity-90 text-primary-100">AI Assistant ⚡</p>
             </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="hover:bg-white/20 p-1.5 rounded-full transition">
            <XIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Chat Area */}
        <div className="flex-grow p-4 overflow-y-auto bg-gray-50 dark:bg-gray-900/50 space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex items-end gap-2 animate-fade-in ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.sender === 'bot' && <img src="https://i.ibb.co/n6K1ssW/siara-avatar.png" alt="Bot" className="w-6 h-6 rounded-full flex-shrink-0 mb-1"/>}
              <div className={`rounded-2xl px-4 py-2.5 max-w-[85%] text-sm leading-relaxed shadow-sm ${
                  msg.sender === 'user' 
                  ? 'bg-primary-600 text-white rounded-br-none' 
                  : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 rounded-bl-none border border-gray-100 dark:border-gray-600'
              }`}>
                {renderMessageContent(msg.content)}
              </div>
            </div>
          ))}
          
          {isTyping && (
             <div className="flex items-end gap-2 justify-start animate-fade-in">
                 <img src="https://i.ibb.co/n6K1ssW/siara-avatar.png" alt="Bot" className="w-6 h-6 rounded-full flex-shrink-0 mb-1"/>
                 <div className="rounded-2xl px-4 py-3 bg-white dark:bg-gray-700 rounded-bl-none border border-gray-100 dark:border-gray-600 shadow-sm">
                     <div className="flex items-center space-x-1">
                         <span className="h-1.5 w-1.5 bg-gray-400 rounded-full animate-bounce delay-0"></span>
                         <span className="h-1.5 w-1.5 bg-gray-400 rounded-full animate-bounce delay-150"></span>
                         <span className="h-1.5 w-1.5 bg-gray-400 rounded-full animate-bounce delay-300"></span>
                     </div>
                 </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-3 border-t dark:border-gray-700 bg-white dark:bg-gray-800 rounded-b-2xl">
            {/* Quick Actions - Horizontal Scroll */}
            <div className="flex gap-2 overflow-x-auto pb-2 mb-1 scrollbar-hide">
                <button onClick={() => handleUserMessage("Show me watches")} className="whitespace-nowrap px-3 py-1 text-xs bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full transition border border-gray-200 dark:border-gray-600">⌚ Show Watches</button>
                <button onClick={() => handleUserMessage("I want to checkout")} className="whitespace-nowrap px-3 py-1 text-xs bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full transition border border-gray-200 dark:border-gray-600">💳 Checkout</button>
                <button onClick={() => handleUserMessage("Track order SOM-76192")} className="whitespace-nowrap px-3 py-1 text-xs bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full transition border border-gray-200 dark:border-gray-600">📦 Track Demo Order</button>
            </div>

            <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700/50 rounded-full px-2 py-1 border dark:border-gray-600 focus-within:ring-2 focus-within:ring-primary-500 focus-within:bg-white dark:focus-within:bg-gray-700 transition-all">
              <button className="p-2 text-gray-400 hover:text-primary-500 transition">
                  <PaperclipIcon className="w-5 h-5"/>
              </button>
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleUserMessage(inputValue)}
                placeholder="Type 'Buy this watch'..."
                className="flex-grow bg-transparent border-none focus:ring-0 text-sm py-2 px-1 dark:text-white placeholder-gray-500"
              />
              <button 
                onClick={() => handleUserMessage(inputValue)} 
                disabled={!inputValue.trim() || isTyping}
                className={`p-2 rounded-full transition-all duration-200 ${inputValue.trim() ? 'bg-primary-600 text-white shadow-md hover:scale-105' : 'bg-gray-300 dark:bg-gray-600 text-gray-500 cursor-not-allowed'}`}
              >
                <SendIcon className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[10px] text-center text-gray-400 mt-2">SIARA can execute actions on the website.</p>
        </div>
      </div>
    </>
  );
};

export default Chatbot;
