'use client';

import { useRef, useState, type FormEvent } from 'react';
import { api } from '@/lib/api';
import { hackathonThemes } from '@/lib/competition';

const teamSizes = [2, 3, 4, 5, 6, 7, 8];

export default function CompetitionForm({ hackathon = false }: { hackathon?: boolean }) {
  const submitting = useRef(false);
  const [pending, setPending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  async function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    setPending(true);
    setError('');
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const endpoint = hackathon ? '/hackathon-competition/register/' : '/freedom-competition/register/';
      const response = await api(endpoint, 'POST', fields);
      if (response.registered !== true) throw new Error('Registration could not be confirmed.');
      setSuccess(true);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Registration could not be saved. Please try again.');
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  return (
    <>
      <p role="status" className="competition-success" hidden={!success}>
        {hackathon ? 'Your hackathon registration has been received.' : 'Your team’s registration has been received.'}
      </p>
      {!success && <form className="competition-form" onSubmit={register} aria-busy={pending}>
        <fieldset disabled={pending}>
          <legend className="competition-form-title">{hackathon ? 'Registration details' : 'Team details'}</legend>
          {hackathon && <label>Participant name
            <input name="participant_name" autoComplete="name" maxLength={150} required />
          </label>}
          <label className={hackathon ? undefined : 'competition-wide'}>College name
            <input name="college_name" autoComplete="organization" maxLength={200} required />
          </label>
          {hackathon ? <label className="competition-wide">Challenge theme
            <select name="theme" defaultValue="" required>
              <option value="" disabled>Select a challenge theme</option>
              {hackathonThemes.map(theme => <option key={theme}>{theme}</option>)}
            </select>
          </label> : <>
            <label>Members count
              <select name="members_count" defaultValue="" required>
                <option value="" disabled>Select 2–8 members</option>
                {teamSizes.map(size => <option key={size} value={size}>{size}</option>)}
              </select>
            </label>
            <label>Category
              <select name="category" defaultValue="" required>
                <option value="" disabled>Select a category</option>
                <option value="horror">Horror</option>
                <option value="romantic">Romantic</option>
                <option value="historical">Historical</option>
                <option value="freedom">Freedom</option>
              </select>
            </label>
          </>}
          <label>Contact number
            <input name="contact_number" type="tel" autoComplete="tel" maxLength={24} required />
          </label>
          <label>Email address
            <input name="email" type="email" autoComplete="email" maxLength={254} required />
          </label>
          {error && <p role="alert" className="competition-error competition-wide">{error}</p>}
          <button type="submit" className="competition-button competition-wide">
            {pending ? 'Submitting…' : hackathon ? 'Register now' : 'Register team'}
          </button>
        </fieldset>
      </form>}
    </>
  );
}
