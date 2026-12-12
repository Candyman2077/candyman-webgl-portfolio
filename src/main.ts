import { createApp } from "vue";
import "./assets/styles/index.scss";
import App from "./App.vue";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { vGlass } from "./directives/glass";

gsap.registerPlugin(ScrollTrigger);

const app = createApp(App);
app.directive("glass", vGlass);
app.mount("#app");
