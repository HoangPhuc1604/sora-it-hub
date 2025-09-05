import bcrypt from 'bcryptjs';
import { query } from './connection';

export const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Hash password for sample users
    const hashedPassword = await bcrypt.hash('password123', 12);

    // Create sample users
    console.log('👤 Creating sample users...');
    
    const users = [
      {
        email: 'admin@soraitHub.com',
        username: 'admin',
        displayName: 'Admin User',
        bio: 'Administrator of Sora IT Hub',
        points: 1000,
        level: 5,
        xp: 2500
      },
      {
        email: 'john@example.com',
        username: 'john_doe',
        displayName: 'John Doe',
        bio: 'Full-stack developer passionate about web technologies',
        points: 750,
        level: 3,
        xp: 1250
      },
      {
        email: 'alice@example.com',
        username: 'alice_smith',
        displayName: 'Alice Smith',
        bio: 'Frontend developer and UI/UX enthusiast',
        points: 500,
        level: 2,
        xp: 750
      }
    ];

    const userIds: number[] = [];

    for (const user of users) {
      // Check if user already exists
      const existingUser = await query(
        'SELECT id FROM users WHERE email = $1',
        [user.email]
      );

      if (existingUser.rows.length === 0) {
        const result = await query(`
          INSERT INTO users (email, username, password, display_name, bio, points, level, xp)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
          RETURNING id
        `, [
          user.email,
          user.username,
          hashedPassword,
          user.displayName,
          user.bio,
          user.points,
          user.level,
          user.xp
        ]);
        userIds.push(result.rows[0].id);
        console.log(`✅ Created user: ${user.email}`);
      } else {
        userIds.push(existingUser.rows[0].id);
        console.log(`⏭️  User already exists: ${user.email}`);
      }
    }

    // Create sample posts
    console.log('📝 Creating sample posts...');
    
    const posts = [
      {
        title: 'Welcome to Sora IT Hub!',
        content: 'This is our new platform for IT professionals to connect, share knowledge, and grow together. Feel free to explore and share your thoughts!',
        tags: ['welcome', 'announcement', 'community'],
        authorId: userIds[0],
        viewCount: 150
      },
      {
        title: 'Best Practices for React Development',
        content: 'Here are some essential best practices I\'ve learned while working with React for the past 3 years...',
        tags: ['react', 'javascript', 'frontend', 'best-practices'],
        authorId: userIds[1],
        viewCount: 89
      },
      {
        title: 'Introduction to TypeScript',
        content: 'TypeScript has become an essential tool for modern JavaScript development. Let me share why you should consider using it...',
        tags: ['typescript', 'javascript', 'programming'],
        authorId: userIds[2],
        viewCount: 67
      }
    ];

    const postIds: number[] = [];

    for (const post of posts) {
      const result = await query(`
        INSERT INTO posts (title, content, tags, author_id, view_count)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id
      `, [
        post.title,
        post.content,
        post.tags,
        post.authorId,
        post.viewCount
      ]);
      postIds.push(result.rows[0].id);
      console.log(`✅ Created post: ${post.title}`);
    }

    // Create sample comments
    console.log('💬 Creating sample comments...');
    
    await query(`
      INSERT INTO comments (content, post_id, author_id)
      VALUES 
        ('Great initiative! Looking forward to being part of this community.', $1, $2),
        ('Thanks for sharing these insights! Very helpful.', $3, $4)
    `, [postIds[0], userIds[1], postIds[1], userIds[2]]);

    // Create sample likes
    console.log('❤️ Creating sample likes...');
    
    await query(`
      INSERT INTO likes (user_id, post_id)
      VALUES 
        ($1, $2),
        ($3, $2),
        ($4, $5)
    `, [userIds[1], postIds[0], userIds[2], postIds[0], userIds[0], postIds[1]]);

    // Create sample follows
    console.log('👥 Creating sample follows...');
    
    await query(`
      INSERT INTO follows (follower_id, following_id)
      VALUES 
        ($1, $2),
        ($3, $2),
        ($3, $1)
    `, [userIds[1], userIds[0], userIds[2], userIds[1]]);

    // Create sample achievements
    console.log('🏆 Creating sample achievements...');
    
    const achievements = [
      {
        name: 'First Post',
        description: 'Create your first post',
        icon: '📝',
        points: 50,
        category: 'content'
      },
      {
        name: 'Community Helper',
        description: 'Help 10 community members',
        icon: '🤝',
        points: 100,
        category: 'community'
      },
      {
        name: 'Knowledge Sharer',
        description: 'Share 5 helpful posts',
        icon: '🧠',
        points: 200,
        category: 'content'
      },
      {
        name: 'Social Butterfly',
        description: 'Get 50 followers',
        icon: '🦋',
        points: 150,
        category: 'social'
      }
    ];

    for (const achievement of achievements) {
      const existingAchievement = await query(
        'SELECT id FROM achievements WHERE name = $1',
        [achievement.name]
      );

      if (existingAchievement.rows.length === 0) {
        await query(`
          INSERT INTO achievements (name, description, icon, points, category)
          VALUES ($1, $2, $3, $4, $5)
        `, [
          achievement.name,
          achievement.description,
          achievement.icon,
          achievement.points,
          achievement.category
        ]);
        console.log(`✅ Created achievement: ${achievement.name}`);
      } else {
        console.log(`⏭️  Achievement already exists: ${achievement.name}`);
      }
    }

    console.log('✅ Database seeding completed successfully!');
    console.log('👤 Sample users created:');
    console.log('  - admin@soraitHub.com (password: password123)');
    console.log('  - john@example.com (password: password123)');
    console.log('  - alice@example.com (password: password123)');

  } catch (error) {
    console.error('❌ Database seeding failed:', error);
    throw error;
  }
};

// Run seeding if this file is executed directly
if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('🎉 Seeding finished');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Seeding failed:', error);
      process.exit(1);
    });
}
