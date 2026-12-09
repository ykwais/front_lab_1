import type { CheckoutForm, FormErrors } from '../../domain/checkout';

interface Props {
  form: CheckoutForm;
  errors: FormErrors;
  update: (changes: Partial<CheckoutForm>) => void;
}

export function CheckoutFields({ form, errors, update }: Props) {
  return (
    <>
      <label htmlFor="name">Имя</label>
      <input
        id="name"
        value={form.name}
        onChange={(event) => update({ name: event.target.value })}
        aria-invalid={!!errors.name}
        aria-describedby={errors.name ? 'name-error' : undefined}
      />
      {errors.name && <p id="name-error">{errors.name}</p>}
      <label htmlFor="email">Email</label>
      <input
        id="email"
        type="email"
        value={form.email}
        onChange={(event) => update({ email: event.target.value })}
        aria-invalid={!!errors.email}
        aria-describedby={errors.email ? 'email-error' : undefined}
      />
      {errors.email && <p id="email-error">{errors.email}</p>}
      <label htmlFor="phone">Телефон</label>
      <input
        id="phone"
        type="tel"
        value={form.phone}
        onChange={(event) => update({ phone: event.target.value })}
        aria-invalid={!!errors.phone}
        aria-describedby={errors.phone ? 'phone-error' : undefined}
      />
      {errors.phone && <p id="phone-error">{errors.phone}</p>}
      <fieldset>
        <legend>Способ получения</legend>
        <label>
          <input
            type="radio"
            name="delivery"
            checked={form.delivery === 'pickup'}
            onChange={() => update({ delivery: 'pickup' })}
          />{' '}
          Самовывоз
        </label>
        <label>
          <input
            type="radio"
            name="delivery"
            checked={form.delivery === 'delivery'}
            onChange={() => update({ delivery: 'delivery' })}
          />{' '}
          Доставка
        </label>
      </fieldset>
      {form.delivery === 'delivery' && (
        <>
          <label htmlFor="city">Город</label>
          <input
            id="city"
            value={form.city}
            onChange={(event) => update({ city: event.target.value })}
            aria-invalid={!!errors.city}
            aria-describedby={errors.city ? 'city-error' : undefined}
          />
          {errors.city && <p id="city-error">{errors.city}</p>}
          <label htmlFor="address">Адрес</label>
          <input
            id="address"
            value={form.address}
            onChange={(event) => update({ address: event.target.value })}
            aria-invalid={!!errors.address}
            aria-describedby={errors.address ? 'address-error' : undefined}
          />
          {errors.address && <p id="address-error">{errors.address}</p>}
        </>
      )}
      <label htmlFor="comment">Комментарий (необязательно)</label>
      <textarea
        id="comment"
        value={form.comment}
        onChange={(event) => update({ comment: event.target.value })}
        aria-invalid={!!errors.comment}
        aria-describedby={errors.comment ? 'comment-error' : undefined}
      />
      {errors.comment && <p id="comment-error">{errors.comment}</p>}
    </>
  );
}
