/**
 * 共用 UI Helper：角色頭像渲染與背景流光球動態變色
 */
export function renderCharacterAvatarHtml(
  em,
  sizeClasses,
  roundedClass = 'rounded-2xl',
  borderClass = 'border-2 border-white',
  extraWrapperClass = '',
) {
  return `
    <div
      class="${sizeClasses} ${roundedClass} ${borderClass} ${extraWrapperClass} char-portrait-frame shrink-0"
      style="box-shadow: 0 8px 20px ${em.tintBg};"
    >
      <img
        src="${em.avatar}"
        alt="${em.id}"
        class="char-portrait-img"
        loading="eager"
        decoding="async"
      />
    </div>
  `;
}

export function updateAmbientOrbs(leftOrbColor, rightOrbColor, centerOrbColor = null) {
  const orbLeft = document.getElementById('orb-left');
  const orbRight = document.getElementById('orb-right');
  const orbCenter = document.getElementById('orb-center');
  if (!orbLeft || !orbRight || !orbCenter) return;

  orbLeft.style.backgroundColor = leftOrbColor || '#bae6fd';
  orbRight.style.backgroundColor = rightOrbColor || '#fde68a';
  orbCenter.style.backgroundColor =
    centerOrbColor || (leftOrbColor && rightOrbColor ? leftOrbColor : '#e9d5ff');
}
