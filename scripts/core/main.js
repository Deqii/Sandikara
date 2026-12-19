import { applyConfig } from "./config.js";
import { initLayout } from "../components/layout.js";
import { initNav } from "../components/nav.js";
import { initFaq } from "../components/faq.js";
import { initAnimations } from "../effects/animations.js";
import { initModal } from "../components/modal.js";
import { initChatbot } from "../components/chatbot.js";

initLayout();
applyConfig();
initNav();
initFaq();
initAnimations();
initModal();
initChatbot();
