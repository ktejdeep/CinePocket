for _ in range(int(input())):
    n = int(input())
    s = input()
    
    ones = s.count('1')
    zeros = n - ones
    
    if ones % 2 == 0:
        print(ones)
        print(*[i+1 for i in range(n) if s[i] == '1'])
    
    elif zeros % 2 == 1:
        print(zeros)
        print(*[i+1 for i in range(n) if s[i] == '0'])
    
    else:
        print(-1)