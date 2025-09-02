# SoraITHub Frontend

A modern IT support platform combining AI assistance, social networking, and NFT technology built with Next.js 15, TypeScript, and Tailwind CSS.

## 🚀 Features

- **AI Chat Bot**: Intelligent IT support assistant powered by AI
- **Social Feed**: Share knowledge, code, and mint NFTs
- **Leaderboard**: Community rankings and achievements
- **Web3 Integration**: Wallet connection and NFT minting
- **Responsive Design**: Mobile-first approach with modern UI/UX
- **Dark/Light Theme**: Automatic theme switching support

## 🛠️ Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS + Custom CSS
- **UI Components**: Radix UI + Custom Components
- **Icons**: Lucide React
- **State Management**: React Hooks
- **Build Tool**: Turbopack (Next.js)

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── ai-chat/           # AI Chat page
│   ├── leaderboard/       # Leaderboard page
│   ├── profile/           # User profile page
│   ├── settings/          # Settings page
│   ├── social-feed/       # Social feed page
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx          # Home page
├── components/            # Reusable components
│   ├── ai-chat/          # AI chat components
│   ├── dashboard/        # Dashboard components
│   ├── layout/           # Layout components (navbar, sidebar)
│   ├── leaderboard/      # Leaderboard components
│   ├── profile/          # Profile components
│   ├── settings/         # Settings components
│   ├── social-feed/      # Social feed components
│   ├── ui/              # Base UI components (buttons, cards, etc.)
│   └── wallet/          # Wallet connection components
├── hooks/               # Custom React hooks
├── lib/                 # Utility functions and constants
│   ├── constants.ts     # Application constants
│   ├── mock-data.ts     # Mock data for development
│   └── utils.ts         # Utility functions
└── types/              # TypeScript type definitions
    └── index.ts        # Global type definitions
```

## 🎨 Design System

### Color Scheme
- **Primary**: Blue gradient (#667eea to #764ba2)
- **Background**: Dynamic dark theme with animated gradient
- **Cards**: Glass morphism effect with subtle borders
- **Text**: High contrast for accessibility

### Typography
- **Font**: Inter (Google Fonts)
- **Scale**: Consistent spacing and sizing
- **Hierarchy**: Clear visual hierarchy for content

### Components
- **Glass Effect**: Backdrop blur with transparency
- **NFT Glow**: Special highlighting for Web3 elements
- **Crypto Border**: Subtle borders for blockchain-related content
- **Animated Background**: Dynamic gradient animation

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/your-repo/sora-it-hub.git
cd sora-it-hub/frontend
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 🎯 Key Features Explained

### AI Chat Bot
- Interactive chat interface with AI assistant
- Code syntax highlighting
- Quick prompt templates
- Conversation history
- Real-time typing indicators

### Social Feed
- Post creation with different types (text, code, NFT)
- NFT minting integration
- Like, comment, and share functionality
- Tag system for content discovery
- User verification badges

### Leaderboard
- Community rankings by contributions
- Multiple categories (Overall, NFT, AI, Code)
- Achievement badges
- Progress tracking
- Personal rank display

### Wallet Integration
- Multiple wallet support (MetaMask, WalletConnect, etc.)
- Connection status indicators
- Secure wallet management
- NFT value tracking

## 🔧 Configuration

### Environment Variables
Create a `.env.local` file in the frontend directory:

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=your-api-url
NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID=your-project-id
```

### Tailwind Configuration
The project uses a custom Tailwind configuration with:
- Custom color palette
- Extended spacing scale
- Custom animations
- Component classes

## 📱 Responsive Design

The application is fully responsive with breakpoints:
- **Mobile**: 320px - 768px
- **Tablet**: 768px - 1024px
- **Desktop**: 1024px+

### Mobile Features
- Collapsible sidebar
- Touch-friendly interfaces
- Optimized layouts
- Swipe gestures support

## 🎨 Theming

### Dark Mode (Default)
- Rich dark backgrounds
- High contrast text
- Subtle accent colors
- Comfortable viewing experience

### Light Mode Support
- Clean light backgrounds
- Proper contrast ratios
- Consistent component styling
- System preference detection

## 🔒 Security

- TypeScript for type safety
- Input validation
- Secure wallet connections
- XSS protection
- CSRF protection

## 🚀 Performance

### Optimizations
- Next.js 15 with Turbopack
- Image optimization
- Code splitting
- Bundle optimization
- Static generation where possible

### Metrics
- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Cumulative Layout Shift**: < 0.1

## 🧪 Testing

### Testing Strategy
- Component testing with Jest
- E2E testing with Playwright
- Visual regression testing
- Accessibility testing

## 📈 Analytics

### Tracking
- User interactions
- Feature usage
- Performance metrics
- Error monitoring

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if needed
5. Submit a pull request

### Code Style
- Use TypeScript
- Follow ESLint rules
- Use Prettier for formatting
- Write meaningful commit messages

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](../LICENSE) file for details.

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- Radix UI for accessible components
- Tailwind CSS for utility-first styling
- Lucide React for beautiful icons
- The open-source community

---

Built with ❤️ by the SoraITHub team