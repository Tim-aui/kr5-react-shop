import { useEffect, useState } from 'react';

// Кнопка «Наверх» показывается только после прокрутки страницы.
function ScrollUpButton() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setIsVisible(window.scrollY > 400);
    }

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!isVisible) {
    return null;
  }

  return (
    <button className="scroll-up" type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
      Наверх
    </button>
  );
}

export default ScrollUpButton;
