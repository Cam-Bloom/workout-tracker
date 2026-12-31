import { NotFound } from '../parts/ScreenState'

// Catches every address that isn't one of ours.
export const meta = () => [{ title: 'That page isn’t here' }]

export default NotFound
