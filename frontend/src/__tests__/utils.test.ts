import { 
  formatDate, 
  formatRelativeTime, 
  truncateText, 
  getStatusColor, 
  getPriorityColor,
  validateEmail 
} from '@/lib/utils';

describe('Utils', () => {
  describe('formatDate', () => {
    it('should format today correctly', () => {
      const today = new Date();
      const result = formatDate(today);
      expect(result).toMatch(/Today at \d{2}:\d{2}/);
    });

    it('should format yesterday correctly', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const result = formatDate(yesterday);
      expect(result).toMatch(/Yesterday at \d{2}:\d{2}/);
    });

    it('should format other dates correctly', () => {
      const date = new Date('2023-01-15T10:30:00Z');
      const result = formatDate(date);
      expect(result).toBe('Jan 15, 2023');
    });
  });

  describe('truncateText', () => {
    it('should truncate long text', () => {
      const longText = 'This is a very long text that should be truncated';
      const result = truncateText(longText, 20);
      expect(result).toBe('This is a very lo...');
    });

    it('should not truncate short text', () => {
      const shortText = 'Short text';
      const result = truncateText(shortText, 20);
      expect(result).toBe('Short text');
    });
  });

  describe('getStatusColor', () => {
    it('should return correct colors for different statuses', () => {
      expect(getStatusColor('OPEN')).toContain('green');
      expect(getStatusColor('IN_PROGRESS')).toContain('blue');
      expect(getStatusColor('CLOSED')).toContain('gray');
    });
  });

  describe('getPriorityColor', () => {
    it('should return correct colors for different priorities', () => {
      expect(getPriorityColor('HIGH')).toContain('red');
      expect(getPriorityColor('MEDIUM')).toContain('yellow');
      expect(getPriorityColor('LOW')).toContain('green');
    });
  });

  describe('validateEmail', () => {
    it('should validate correct email addresses', () => {
      expect(validateEmail('test@example.com')).toBe(true);
      expect(validateEmail('user.name@domain.co.uk')).toBe(true);
    });

    it('should reject invalid email addresses', () => {
      expect(validateEmail('invalid-email')).toBe(false);
      expect(validateEmail('@example.com')).toBe(false);
      expect(validateEmail('test@')).toBe(false);
    });
  });
});
