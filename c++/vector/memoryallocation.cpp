//#include<iostream>
//#include<vector>                 
//
//using namespace std;
//int main(){
//	vector<int>vec;
//	
//	vec.push_back(1);        
//	vec.push_back(2);
//	vec.push_back(4);
//	
//	cout<< vec.size()<<endl;
//	cout<< vec.capacity()<<endl;
//	 
//}




#include <iostream>
#include <map>
#include <vector>

int main() {
      map<char,int>mp;
      multimap<int,char,greater<int>>mp1;
      vector<char>ans;
   string s =  "tree";
   
      for(char i : s){
        mp[i]++;
      }
      for(auto i : mp){
      mp1.insert({i.second,i.first});
      }for(auto i : mp1){
        for(int j = 0; j<i.first; j++){
          if(j<i.first){
            ans.push_back(i.second);
          }
        }
      }cout<<ans;

    return 0;
}