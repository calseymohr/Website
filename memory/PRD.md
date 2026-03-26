# Umimatsu Japanese Restaurant - PRD

## Original Problem Statement
Build a modern, professional, and conversion-focused website for a Japanese restaurant called Umimatsu Japanese Restaurant in BGC, Philippines.

## User Personas
- **Diners**: People looking for authentic Japanese food in BGC
- **Group/Event Planners**: Those seeking private dining spaces for celebrations
- **Online Orderers**: Customers wanting delivery or pickup

## Core Requirements
1. Hero section with 4.7 rating badge and CTAs
2. Interactive menu with category filters
3. Reservation system (name, date, time, party size)
4. Internal order form with cart functionality
5. Social proof/reviews section
6. Services display (Dine-in, Takeout, Delivery, Group)
7. Photo gallery
8. Contact section with Google Maps
9. Social media integration (Facebook, Instagram)

## What's Been Implemented (March 26, 2026)
- [x] Full responsive website with all sections
- [x] Hero section with glassmorphism effects and rating badge
- [x] Sticky navigation with smooth scrolling
- [x] Interactive menu with 5 category tabs (All, Ramen, Sushi, Mains, Sides)
- [x] 10 menu items with images, descriptions, prices
- [x] Cart functionality with quantity controls
- [x] Order modal with checkout flow (delivery/pickup options)
- [x] Reservation form with date picker, time slots, party size
- [x] Reviews section with 4.7 rating display
- [x] Services section (4-column grid)
- [x] Photo gallery grid
- [x] Contact section with address, phone, hours, map
- [x] Footer with social links
- [x] Mobile responsive design

## Backend APIs
- GET /api/menu - Menu items with categories
- POST /api/reservations - Create reservation
- POST /api/orders - Place order with total calculation
- POST /api/contact - Contact form submission

## Tech Stack
- Frontend: React, Tailwind CSS, Shadcn/UI
- Backend: FastAPI, MongoDB
- Typography: Cormorant Garamond (headings), Outfit (body)
- Colors: Vermilion Red (#E63946), Ink Black (#1A1A1A), Off-White (#F9F9F8)

## Prioritized Backlog
### P0 (Critical)
- All complete

### P1 (High Priority)
- Admin dashboard for managing reservations/orders
- Email notifications for reservations
- Payment integration for online orders

### P2 (Medium Priority)
- User accounts for order history
- Loyalty program
- Online menu PDF download
- Multi-language support (Filipino, Japanese)

## Next Tasks
1. Add admin dashboard for reservation management
2. Integrate email confirmation for reservations
3. Add Stripe/PayPal for online payment
