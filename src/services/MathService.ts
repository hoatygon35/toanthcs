export class MathService {
  // Tìm tất cả ước của một số
  static findDivisors(n: number): number[] {
    if (n <= 0 || !Number.isInteger(n)) return [];
    
    const divisors: number[] = [];
    for (let i = 1; i <= Math.sqrt(n); i++) {
      if (n % i === 0) {
        divisors.push(i);
        if (i !== n / i) {
          divisors.push(n / i);
        }
      }
    }
    return divisors.sort((a, b) => a - b);
  }

  // Phân tích ra thừa số nguyên tố
  static primeFactorization(n: number): { prime: number; power: number }[] {
    if (n <= 1 || !Number.isInteger(n)) return [];
    
    const factors: { prime: number; power: number }[] = [];
    let num = n;

    for (let i = 2; i <= Math.sqrt(num); i++) {
      let count = 0;
      while (num % i === 0) {
        count++;
        num /= i;
      }
      if (count > 0) {
        factors.push({ prime: i, power: count });
      }
    }

    if (num > 1) {
      factors.push({ prime: num, power: 1 });
    }

    return factors;
  }

  // Tìm ƯCLN (GCD)
  static gcd(a: number, b: number): number {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b !== 0) {
      const temp = b;
      b = a % b;
      a = temp;
    }
    return a;
  }

  // Tìm BCNN (LCM)
  static lcm(a: number, b: number): number {
    if (a === 0 || b === 0) return 0;
    return Math.abs(a * b) / this.gcd(a, b);
  }

  // Kiểm tra số nguyên tố
  static isPrime(n: number): boolean {
    if (n < 2 || !Number.isInteger(n)) return false;
    if (n === 2) return true;
    if (n % 2 === 0) return false;
    
    for (let i = 3; i <= Math.sqrt(n); i += 2) {
      if (n % i === 0) return false;
    }
    return true;
  }

  // Rút gọn phân số
  static simplifyFraction(numerator: number, denominator: number): { num: number; den: number } {
    if (denominator === 0) throw new Error("Mẫu số không thể bằng 0");
    
    const gcdValue = this.gcd(numerator, denominator);
    return {
      num: numerator / gcdValue,
      den: denominator / gcdValue
    };
  }

  // Giải phương trình bậc nhất ax + b = 0
  static solveLinearEquation(a: number, b: number): string {
    if (a === 0) {
      if (b === 0) return "Phương trình có vô số nghiệm";
      return "Phương trình vô nghiệm";
    }
    return `x = ${(-b / a).toFixed(2)}`;
  }

  // Giải phương trình bậc hai ax² + bx + c = 0
  static solveQuadraticEquation(a: number, b: number, c: number): { 
    solutions: number[]; 
    delta: number; 
    message: string 
  } {
    if (a === 0) {
      return { 
        solutions: [], 
        delta: 0, 
        message: "Đây không phải phương trình bậc hai" 
      };
    }

    const delta = b * b - 4 * a * c;

    if (delta < 0) {
      return { 
        solutions: [], 
        delta, 
        message: "Phương trình vô nghiệm" 
      };
    } else if (delta === 0) {
      const x = -b / (2 * a);
      return { 
        solutions: [x], 
        delta, 
        message: `Phương trình có nghiệm kép` 
      };
    } else {
      const x1 = (-b + Math.sqrt(delta)) / (2 * a);
      const x2 = (-b - Math.sqrt(delta)) / (2 * a);
      return { 
        solutions: [x1, x2], 
        delta, 
        message: "Phương trình có hai nghiệm phân biệt" 
      };
    }
  }

  // Tính diện tích hình chữ nhật
  static rectangleArea(length: number, width: number): number {
    return length * width;
  }

  // Tính diện tích hình tròn
  static circleArea(radius: number): number {
    return Math.PI * radius * radius;
  }

  // Tính chu vi hình tròn
  static circlePerimeter(radius: number): number {
    return 2 * Math.PI * radius;
  }

  // Định lý Pythagore: tính cạnh huyền
  static pythagoreanHypotenuse(a: number, b: number): number {
    return Math.sqrt(a * a + b * b);
  }

  // Chuyển đổi phân số thành số thập phân
  static fractionToDecimal(numerator: number, denominator: number): string {
    if (denominator === 0) return "Không xác định";
    return (numerator / denominator).toString();
  }

  // Format số với LaTeX
  static formatLatex(expression: string): string {
    return `$${expression}$`;
  }
}
