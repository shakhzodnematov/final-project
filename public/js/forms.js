// Checks forms before they are sent and shows a clear message under each field.

// Returns the problem with a field, or an empty text when it is fine.
function fieldProblem(field) {
  const label = field.closest('label').firstChild.textContent.trim();
  const { validity, value, dataset } = field;

  if (field.required && value.trim() === '') {
    return field.type === 'file' ? 'Choose a file.' : `${label} is required.`;
  }
  if (dataset.match && value !== field.form.elements[dataset.match].value) return 'The two passwords do not match.';
  if (field.type === 'file' && field.files[0] && field.files[0].size > dataset.maxMb * 1024 * 1024) {
    return `This file is too large. Choose one up to ${dataset.maxMb} MB.`;
  }
  if (value === '' && validity.valid) return ''; // an optional field left empty
  if (field.minLength > 0 && value.trim().length < field.minLength) return `Use at least ${field.minLength} characters.`;
  if (validity.valid) return '';
  if (dataset.message) return dataset.message;
  if (field.type === 'email') return 'Enter an email address like name@example.com.';
  if (field.type === 'number') return `Enter a whole number from ${field.min} to ${field.max}.`;
  if (field.type === 'date') return validity.rangeUnderflow ? 'Choose a date that is today or later.' : 'Choose a valid date.';
  return 'Check this value.';
}

// Shows or clears the message of one field. Returns true when the field is fine.
function checkField(field) {
  const problem = fieldProblem(field);
  const label = field.closest('label');
  let note = $('.field-error', label);
  if (!note) {
    note = document.createElement('span');
    note.className = 'field-error';
    note.setAttribute('role', 'alert');
    label.append(note);
  }
  note.textContent = problem;
  field.setAttribute('aria-invalid', problem !== '');
  return problem === '';
}

// Connects a form with the function that sends it.
// send(formData) runs only when every field is fine. Errors from the server appear above the form.
function onSubmit(form, send) {
  const fields = [...form.elements].filter((field) =>
    field.matches('input:not([type=hidden], [type=checkbox], [readonly]), textarea, select'));
  const errorBox = document.createElement('p');
  errorBox.className = 'notice error';
  errorBox.setAttribute('role', 'alert');
  errorBox.hidden = true;
  form.prepend(errorBox);
  form.noValidate = true; // our messages replace the browser's own bubbles

  fields.forEach((field) => {
    field.addEventListener('blur', () => { if (field.value) checkField(field); });
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') checkField(field);
    });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    errorBox.hidden = true;
    const badFields = fields.filter((field) => !field.disabled && !checkField(field));
    if (badFields.length > 0) {
      badFields[0].focus();
      return;
    }

    const button = $('button:not([type=button])', form);
    button.disabled = true; // a second click must not send the form twice
    try {
      await send(new FormData(form));
    } catch (error) {
      errorBox.textContent = error.message;
      errorBox.hidden = false;
      errorBox.scrollIntoView({ block: 'center' });
    }
    button.disabled = false;
  });
}

// Empties a form and its error messages.
function clearForm(form) {
  form.reset();
  $$('.field-error', form).forEach((note) => note.remove());
  $$('[aria-invalid]', form).forEach((field) => field.removeAttribute('aria-invalid'));
}
