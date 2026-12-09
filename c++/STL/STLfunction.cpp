//        // ERASE FUNCTION                         BEFORE               RESULT              IMPORTANT FOR THIS
//
//v.erase(v.begin()+1);                           // {1,2,3,4}          {1,3,4}  
//
//  v.erase(v.begin()+2 ,v.begin()+4);            // {1,2,3,4,5}       {1,2,5}       [START & END](count begin()+2 but not count begin()+4     
//
//
//
//          // INSERT FUNCTION 
//
//vector<int>ans(2,10);                                              //  {10,10}
//ans.insert(ans.begin(),20);                   //  {10,10}            {20,10,10}
//ans.insert(ans.begin()+1,2,30);               // {20,10,10}       {20,30,30,10,10}     
	      
	      
	      
	      
#include<iostream>
	      
#include<vector>
using namespace std;
int main(){
	vector<int>ans = {2,4,6,8,6};
    ans.erase(ans.begin()+1 , ans.begin()+4);
   for(int i: ans){
   	cout<<i<<" ";
   }
   return 0;
}	      
	      