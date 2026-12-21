import * as yup from 'yup';
import { EVENT_CATEGORIES, EVENT_FORMATS } from '../utils/eventFormat';

export const EventValidation = yup.object().shape({
  title: yup
    .string()
    .trim()
    .min(3, 'Event title must be at least 3 characters')
    .max(120, 'Event title must be 120 characters or fewer')
    .required('Event title is required'),
  category: yup
    .string()
    .oneOf(EVENT_CATEGORIES.filter((category) => category !== 'All categories'), 'Select a valid category')
    .required('Select a category'),
  hostClub: yup.string().required('Select the club hosting the event'),
  date: yup
    .string()
    .required('Choose a date')
    .test('future', 'The event must start in the future', function validate(value) {
      const { time } = this.parent;
      if (!value || !time) return true;
      return new Date(`${value}T${time}`) > new Date();
    }),
  time: yup.string().required('Choose a start time'),
  venue: yup
    .string()
    .trim()
    .min(2, 'Venue is required')
    .max(120, 'Venue must be 120 characters or fewer')
    .required('Venue is required'),
  capacity: yup
    .number()
    .typeError('Capacity must be a number')
    .integer('Capacity must be a whole number')
    .min(1, 'Capacity must be at least 1')
    .max(500, 'Capacity cannot be more than 500')
    .required('Capacity is required'),
  price: yup.number().when('isFree', {
    is: false,
    then: (schema) =>
      schema
        .typeError('Ticket price must be a number')
        .moreThan(0, 'Enter a ticket price or mark the event as free')
        .max(1000, 'Ticket price cannot be more than 1000 OMR')
        .required('Ticket price is required'),
    otherwise: (schema) => schema.min(0),
  }),
  description: yup
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(1000, 'Description must be 1000 characters or fewer')
    .required('Description is required'),
  format: yup.string().oneOf(EVENT_FORMATS, 'Select a valid format').required('Select a format'),
  isFree: yup.boolean(),
  requireStudentId: yup.boolean(),
});
