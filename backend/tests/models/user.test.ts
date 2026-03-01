import User from '../../src/models/User';
import '../setup';

describe('User Model', () => {
  const validUser = {
    username: 'testuser',
    email: 'test@example.com',
    password: 'password123',
  };

  it('should create a user successfully', async () => {
    const user = await User.create(validUser);
    expect(user._id).toBeDefined();
    expect(user.username).toBe(validUser.username);
    expect(user.email).toBe(validUser.email);
    expect(user.status).toBe('offline');
  });

  it('should hash the password before saving', async () => {
    const user = await User.create(validUser);
    const userWithPassword = await User.findById(user._id).select('+password');
    expect(userWithPassword!.password).not.toBe(validUser.password);
    expect(userWithPassword!.password).toMatch(/^\$2[aby]\$/);
  });

  it('should compare passwords correctly', async () => {
    const user = await User.create(validUser);
    const userWithPassword = await User.findById(user._id).select('+password');
    const isMatch = await userWithPassword!.comparePassword(validUser.password);
    expect(isMatch).toBe(true);
    const isWrong = await userWithPassword!.comparePassword('wrongpassword');
    expect(isWrong).toBe(false);
  });

  it('should not allow duplicate email', async () => {
    await User.create(validUser);
    try {
      await User.create({ ...validUser, username: 'other' });
      fail('Should have thrown');
    } catch (err: any) {
      expect(err).toBeDefined();
      expect(err.code === 11000 || err.name === 'MongoServerError').toBeTruthy();
    }
  });

  it('should not allow duplicate username', async () => {
    await User.create(validUser);
    try {
      await User.create({ ...validUser, email: 'other@example.com' });
      fail('Should have thrown');
    } catch (err: any) {
      expect(err).toBeDefined();
      expect(err.code === 11000 || err.name === 'MongoServerError').toBeTruthy();
    }
  });

  it('should strip password from toJSON', async () => {
    const user = await User.create(validUser);
    const json = user.toJSON();
    expect(json.password).toBeUndefined();
    expect(json.refreshToken).toBeUndefined();
  });
});
