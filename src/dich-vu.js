function switchTourTab(tabKey) {
  const tab2n1d = document.getElementById('tab-2n1d');
  const tab3n2d = document.getElementById('tab-3n2d');
  const panel2n1d = document.getElementById('panel-2n1d');
  const panel3n2d = document.getElementById('panel-3n2d');

  if (!tab2n1d || !tab3n2d || !panel2n1d || !panel3n2d) return;

  const activeClasses = 'px-gutter-lg py-2.5 rounded-md bg-accent text-on-accent font-label transition-colors duration-state-change cursor-pointer';
  const inactiveClasses = 'px-gutter-lg py-2.5 rounded-md text-on-surface-variant hover:text-primary font-label transition-colors duration-state-change cursor-pointer';

  const is2n1d = tabKey === '2n1d';
  tab2n1d.setAttribute('aria-selected', String(is2n1d));
  tab2n1d.className = is2n1d ? activeClasses : inactiveClasses;

  tab3n2d.setAttribute('aria-selected', String(!is2n1d));
  tab3n2d.className = !is2n1d ? activeClasses : inactiveClasses;

  panel2n1d.classList.toggle('hidden', !is2n1d);
  panel3n2d.classList.toggle('hidden', is2n1d);
}

window.switchTourTab = switchTourTab;

document.addEventListener('DOMContentLoaded', () => {
  const tab2n1d = document.getElementById('tab-2n1d');
  const tab3n2d = document.getElementById('tab-3n2d');

  if (tab2n1d) {
    tab2n1d.addEventListener('click', () => switchTourTab('2n1d'));
  }
  if (tab3n2d) {
    tab3n2d.addEventListener('click', () => switchTourTab('3n2d'));
  }

  const bookingForm = document.getElementById('booking-form');
  const bookingSuccess = document.getElementById('booking-success');
  if (bookingForm && bookingSuccess) {
    bookingForm.addEventListener('submit', (event) => {
      event.preventDefault();
      bookingSuccess.classList.remove('hidden');
      bookingForm.reset();
    });
  }
});
