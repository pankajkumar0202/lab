#include<iostream>
#include<vector>                // vecotr use library 

using namespace std;
int main(){

        // vector declrarion       //
   vector<int>ans;            
  // vector<int>ans(5,0);         // 5 = size , 0 = element
//  vector<int>ans = {1,2,3,4,5};

 ans.push_back(2);              // push.back function means add the element
 ans.push_back(3);
 ans.push_back(4);

  cout<<"size = "<< ans.size()<<endl;
  // ans.pop_back();                       // pop.pop function means delete the last element
  
//  for(int i : ans){                 // for each loop where i = element
//  cout<< i <<endl;	
//  }

// cout<< ans.front() << endl;             // front function means print the first element 
  
  // cout<< ans.back() << endl;               //  back function means print the last element
  
  return 0;
}