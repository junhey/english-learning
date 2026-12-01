import './style.css';
import { App } from './app';

const el = document.querySelector<HTMLElement>('#app');
if (el) {
  void new App(el).start();
}
